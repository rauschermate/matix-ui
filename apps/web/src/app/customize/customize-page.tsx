'use client';

import { useState, useMemo, useEffect } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { ThemeDefinition } from '@matixui/tokens/themes/types';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { adjustmentTokens, useAdjustmentMode } from '@/lib/theme-adjustment';
import { resolveTokens, generateCssExport } from './token-resolver';
import { Separator } from '@matixui/components/separator';
import { ControlsPanel } from './controls-panel';
import { styles as dockStyles } from './controls-panel.styles';
import { ComponentPreview } from './component-preview';
import { ColorScales } from './color-scales';
import { useIsDark } from '@/lib/use-is-dark';
import {
  SITE_THEMES,
  DEFAULT_THEME_ID,
  mirrorSurfacePins,
  normalizeThemeId,
} from '@/lib/site-themes';

// ── Available themes ────────────────────────────────────────────────────────

const themes = SITE_THEMES;
const DEFAULT_THEME = themes.find((t) => t.id === DEFAULT_THEME_ID) ?? themes[0];

const hookNames = (theme: ThemeDefinition) =>
  theme.hooks ? [...Object.keys(theme.hooks.base), ...Object.keys(theme.hooks.dark ?? {})] : [];

const ALL_HOOKS = new Set(themes.flatMap(hookNames));

// ── Web fonts ───────────────────────────────────────────────────────────────

const googleFont = (family: string) =>
  `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@400;500;600;700&display=swap`;

// Fontsource publishes one stylesheet per weight, so a family costs four links.
const fontsource = (id: string, version: string) =>
  [400, 500, 600, 700].map(
    (w) => `https://cdn.jsdelivr.net/npm/@fontsource/${id}@${version}/${w}.css`,
  );

/** Stylesheets to load per font stack. A stack with no entry here loads nothing. */
const webFontUrls: Record<string, string[]> = {
  '"Figtree", system-ui, sans-serif': [googleFont('Figtree')],
  '"Geist", system-ui, sans-serif': [googleFont('Geist')],
  '"Inter", system-ui, sans-serif': [googleFont('Inter')],
  '"Montserrat", system-ui, sans-serif': [googleFont('Montserrat')],
  '"Nunito", system-ui, sans-serif': [googleFont('Nunito')],
  '"Open Sans", system-ui, sans-serif': [googleFont('Open Sans')],
  '"Plus Jakarta Sans", system-ui, sans-serif': [googleFont('Plus Jakarta Sans')],
  '"Roboto", system-ui, sans-serif': [googleFont('Roboto')],
  '"Commit Mono", monospace': fontsource('commit-mono', '5.3.0'),
  '"Fira Code", monospace': [googleFont('Fira Code')],
  '"Geist Mono", monospace': [googleFont('Geist Mono')],
  '"IBM Plex Mono", monospace': [googleFont('IBM Plex Mono')],
  '"JetBrains Mono", monospace': [googleFont('JetBrains Mono')],
  '"Roboto Mono", monospace': [googleFont('Roboto Mono')],
  '"Source Code Pro", monospace': [googleFont('Source Code Pro')],
};

// ── Types ───────────────────────────────────────────────────────────────────

export type ThemeState = {
  themeId: string;
  presetId: string | null;
  /** Control values keyed by control.key */
  values: Record<string, string | number | boolean>;
  /**
   * Control keys the user has moved since picking the current preset.
   * A preset may set tokens no control owns (Liquid Glass seeds `surface.bg`
   * and `surface.borderColor`; those have no picker) and tokens a *slider*
   * owns, which can't be inverted back into a slider position. So presets are
   * applied as raw token overrides and win by default — until you touch the
   * control that owns the token, at which point the control takes over.
   */
  touched: Record<string, true>;
  fontSans: string;
  fontMono: string;
  /** Seed of the sequential chart palette. Null follows the primary color. */
  chartSequential: string | null;
  /**
   * Categorical slots the user picked, keyed `charts.series<n>`. One set for
   * both appearances: a picked color is a brand choice, not a light/dark step.
   */
  chartSeries: Record<string, string>;
};

/** Token keys a control writes — used to decide whether a preset value stands. */
function controlTokens(control: ThemeDefinition['controls'][number]): string[] {
  if (control.type === 'color' || control.type === 'select') return [control.token];
  return Object.keys(control.tokens);
}

/**
 * Compose a theme's semantic tokens for one appearance: base → preset → controls.
 *
 * The preset layer applies *every* token it declares, not just ones a color
 * control happens to own — that was the old behavior, and it silently dropped
 * Liquid Glass's `surface.bg`/`surface.borderColor` and Skeuomorphic's surface
 * gradient. A control reclaims its tokens once the user has moved it.
 */
function composeTokens(
  theme: ThemeDefinition,
  state: ThemeState,
  isDark: boolean,
): Record<string, string> {
  const tokens = isDark ? { ...theme.tokens.dark } : { ...theme.tokens.light };

  const preset = state.presetId ? theme.presets?.[state.presetId] : undefined;
  const presetTokens = preset ? (isDark ? preset.dark : preset.light) : {};
  Object.assign(tokens, presetTokens);

  const deferredToPreset = new Set<string>();
  for (const control of theme.controls) {
    if (state.touched[control.key]) continue;
    for (const token of controlTokens(control)) {
      if (presetTokens[token] !== undefined) deferredToPreset.add(token);
    }
  }

  for (const control of theme.controls) {
    const value = state.values[control.key];
    if (value === undefined) continue;

    // Color controls run their derivation even while deferred to a preset —
    // off the preset's seed — so a preset only has to pin the seed and any
    // token it deliberately designs; everything else follows the formula.
    // A preset pin on a derived token stands until the user moves the seed.
    if (control.type === 'color' && typeof value === 'string') {
      const deferred = deferredToPreset.has(control.token);
      const seedValue = deferred ? presetTokens[control.token] : value;
      if (!deferred) tokens[control.token] = value;
      // The hex text field accepts free text, and the derive functions read the
      // seed's lightness to choose a hover direction and an on-color.
      // oklabLightness() answers 0.5 for anything it can't parse as hex, so a
      // half-typed or `oklch(…)` value derives from mid-gray rather than
      // throwing — the next keystroke corrects it.
      if (control.derive && typeof seedValue === 'string' && seedValue !== '') {
        for (const [derivedToken, deriveFn] of Object.entries(control.derive)) {
          // A preset pin on a derived token stands until the user moves the
          // seed — except on the control's own token, which IS the seed. Its
          // pin is the input to the derivation, not a replacement for the
          // output, so skipping it would leave a preset on step 500 while its
          // hover derived to 700.
          if (
            derivedToken !== control.token &&
            !state.touched[control.key] &&
            presetTokens[derivedToken] !== undefined
          ) {
            continue;
          }
          tokens[derivedToken] = deriveFn(seedValue, isDark);
        }
      }
      continue;
    }

    const writes = controlTokens(control);
    if (writes.length > 0 && writes.every((t) => deferredToPreset.has(t))) continue;

    if (control.type === 'slider' && typeof value === 'number') {
      for (const [tokenKey, transformFn] of Object.entries(control.tokens)) {
        tokens[tokenKey] = transformFn(value);
      }
    } else if (control.type === 'toggle' && typeof value === 'boolean') {
      for (const [tokenKey, { on, off }] of Object.entries(control.tokens)) {
        tokens[tokenKey] = value ? on : off;
      }
    } else if (control.type === 'select' && typeof value === 'string') {
      tokens[control.token] = value;
    }
  }

  if (state.fontSans) tokens['fontFamily.sans'] = state.fontSans;
  if (state.fontMono) tokens['fontFamily.mono'] = state.fontMono;

  Object.assign(tokens, state.chartSeries);
  if (state.chartSequential) tokens[hooks.chartSequential] = state.chartSequential;

  return tokens;
}

/** The tokens that follow an adjusted color, such as the glass tint of a darker primary. */
function derivedTokens(
  theme: ThemeDefinition,
  adjusted: Record<string, string>,
  isDark: boolean,
): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const control of theme.controls) {
    if (control.type !== 'color') continue;
    const seed = adjusted[control.token];
    if (!seed) continue;
    for (const [token, derive] of Object.entries(control.derive ?? {})) {
      tokens[token] = derive(seed, isDark);
    }
  }
  return tokens;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function getDefaultValues(theme: ThemeDefinition): Record<string, string | number | boolean> {
  const values: Record<string, string | number | boolean> = {};
  for (const control of theme.controls) {
    if (control.type === 'slider') {
      values[control.key] = control.defaultValue;
    } else if (control.type === 'color') {
      // Default from theme's light tokens
      values[control.key] = theme.tokens.light[control.token] ?? '';
    } else if (control.type === 'toggle') {
      values[control.key] = control.defaultValue;
    } else if (control.type === 'select') {
      values[control.key] = control.defaultValue;
    }
  }
  return values;
}

// ── Component ───────────────────────────────────────────────────────────────

export function CustomizePage() {
  const isDark = useIsDark();
  const [state, setState] = useState<ThemeState>(() => ({
    themeId: DEFAULT_THEME_ID,
    presetId: 'zinc',
    values: getDefaultValues(DEFAULT_THEME),
    touched: {},
    fontSans: '',
    fontMono: '',
    chartSequential: null,
    chartSeries: {},
  }));

  const theme = themes.find((t) => t.id === state.themeId) ?? DEFAULT_THEME;

  useEffect(() => {
    const siteThemeId = normalizeThemeId(document.documentElement.dataset.theme);
    if (siteThemeId !== DEFAULT_THEME_ID) handleThemeChange(siteThemeId);
  }, []);

  // Keep the color pickers showing the active preset's colors. Token values
  // themselves are applied in previewStyle straight from the preset, so this
  // only syncs what the panel displays — and only for controls the user hasn't
  // taken over, whose own value must not be clobbered on a dark-mode flip.
  useEffect(() => {
    const currentTheme = themes.find((t) => t.id === state.themeId) ?? DEFAULT_THEME;
    const presetId = state.presetId;
    if (!presetId || !currentTheme.presets?.[presetId]) return;
    const preset = currentTheme.presets[presetId];
    const presetTokens = isDark ? preset.dark : preset.light;

    setState((prev) => {
      const newValues = { ...prev.values };
      for (const control of currentTheme.controls) {
        if (control.type !== 'color' || prev.touched[control.key]) continue;
        if (presetTokens[control.token] !== undefined) {
          newValues[control.key] = presetTokens[control.token];
        }
      }
      return { ...prev, values: newValues };
    });
  }, [isDark, state.themeId, state.presetId]);

  // Load web fonts
  useEffect(() => {
    [state.fontSans, state.fontMono].filter(Boolean).forEach((font) => {
      (webFontUrls[font] ?? []).forEach((url, i) => {
        const id = `webfont-${font.replace(/[^a-z]/gi, '')}-${i}`;
        if (document.getElementById(id)) return;
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = url;
        document.head.appendChild(link);
      });
    });
  }, [state.fontSans, state.fontMono]);

  // Build preview style from theme tokens + preset + control overrides
  const adjustment = useAdjustmentMode();
  const composedTokens = useMemo(() => {
    const adjusted = adjustmentTokens(theme, adjustment, isDark);
    return {
      ...composeTokens(theme, state, isDark),
      ...derivedTokens(theme, adjusted, isDark),
      ...adjusted,
    };
  }, [theme, state, isDark, adjustment]);

  const previewStyle = useMemo(() => {
    // mirrorSurfacePins writes into the map, and the panel reads the original.
    const baseTokens = { ...composedTokens };

    const preset = state.presetId ? theme.presets?.[state.presetId] : undefined;
    mirrorSurfacePins(theme.id, preset ? (isDark ? preset.dark : preset.light) : {}, baseTokens);

    // Resolve semantic keys → compiled CSS variable names
    const resolved = resolveTokens(baseTokens);

    // composeTokens already set the sans token, which components read. This
    // also sets the container's own font-family so preview text that styles
    // itself with plain CSS follows the pick.
    if (state.fontSans) {
      resolved['fontFamily'] = state.fontSans;
    }

    // Add globals.css vars for site chrome
    if (baseTokens['colors.primary']) resolved['--primary'] = baseTokens['colors.primary'];
    if (baseTokens['colors.onPrimary']) resolved['--primary-fg'] = baseTokens['colors.onPrimary'];
    if (baseTokens['colors.bgBase']) resolved['--bg-base'] = baseTokens['colors.bgBase'];
    if (baseTokens['colors.bgSubtle']) resolved['--bg-subtle'] = baseTokens['colors.bgSubtle'];
    if (baseTokens['colors.fgBase']) resolved['--fg-base'] = baseTokens['colors.fgBase'];
    if (baseTokens['colors.fgMuted']) resolved['--fg-muted'] = baseTokens['colors.fgMuted'];
    if (baseTokens['colors.border']) resolved['--border'] = baseTokens['colors.border'];

    // Custom properties inherit, so the site theme's hooks on <html> reach into
    // the preview. `initial` drops a hook back to the component's fallback.
    const owned = new Set(hookNames(theme));
    for (const hook of ALL_HOOKS) {
      if (!owned.has(hook)) resolved[hook] = 'initial';
    }

    return resolved;
  }, [composedTokens, theme, state.presetId, state.fontSans, isDark]);

  function handleThemeChange(themeId: string) {
    const newTheme = themes.find((t) => t.id === themeId) ?? DEFAULT_THEME;
    const firstPreset = newTheme.presets ? Object.keys(newTheme.presets)[0] : null;
    setState({
      themeId,
      presetId: firstPreset,
      values: getDefaultValues(newTheme),
      touched: {},
      fontSans: state.fontSans,
      fontMono: state.fontMono,
      chartSequential: state.chartSequential,
      chartSeries: state.chartSeries,
    });
  }

  function handleCopyCss() {
    // Same composition the preview uses, so the export can't drift from it.
    const light = composeTokens(theme, state, false);
    const dark = composeTokens(theme, state, true);
    navigator.clipboard.writeText(generateCssExport(theme.name, light, dark));
  }

  const isGlass = theme.id === 'liquid-glass';
  const isSkeuomorphic = theme.id === 'skeuomorphic';
  const isClay = theme.id === 'claymorphic';
  const previewClasses = [
    'customize-preview',
    isGlass ? 'customize-preview-glass' : '',
    isSkeuomorphic ? 'customize-preview-skeuomorphic' : '',
    isClay ? 'customize-preview-clay' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="customize-layout">
      {/* `data-theme` scopes any package-shipped theme CSS to the preview pane;
          themes whose hooks still live in globals.css under `:root[data-theme]`
          are unaffected and keep using their `customize-preview-*` class. */}
      <main
        id="main"
        className={`${previewClasses} ${stylex.props(dockStyles.previewInset).className}`}
        style={previewStyle}
        data-theme={theme.id}
      >
        <div className="customize-preview-grid">
          <ColorScales theme={theme} isDark={isDark} />
          <Separator />
          <ComponentPreview />
        </div>
      </main>
      <ControlsPanel
        themes={themes}
        theme={theme}
        state={state}
        isDark={isDark}
        tokens={composedTokens}
        onChange={setState}
        onThemeChange={handleThemeChange}
        onCopyCss={handleCopyCss}
      />
    </div>
  );
}
