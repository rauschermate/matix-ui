'use client';

import { useState, useMemo, useEffect } from 'react';
import { modernTheme } from '@matix/tokens/themes/modern';
import { liquidGlassTheme } from '@matix/tokens/themes/liquid-glass';
import { neumorphTheme } from '@matix/tokens/themes/neumorph';
import { claymorphicTheme } from '@matix/tokens/themes/claymorphic';
import type {
  ThemeDefinition,
  ThemeSliderControl,
  ThemeColorControl,
} from '@matix/tokens/themes/types';
import { resolveTokens, generateCssExport } from './token-resolver';
import { ControlsPanel } from './controls-panel';
import { ComponentPreview } from './component-preview';

// ── Available themes ────────────────────────────────────────────────────────

const themes: ThemeDefinition[] = [modernTheme, liquidGlassTheme, neumorphTheme, claymorphicTheme];

// ── Google Fonts ────────────────────────────────────────────────────────────

const googleFontUrls: Record<string, string> = {
  '"Inter", system-ui, sans-serif':
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  '"Nunito", system-ui, sans-serif':
    'https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700&display=swap',
  '"Plus Jakarta Sans", system-ui, sans-serif':
    'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
  '"JetBrains Mono", monospace':
    'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap',
  '"Fira Code", monospace':
    'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&display=swap',
  '"Source Code Pro", monospace':
    'https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400;500;600;700&display=swap',
};

// ── Types ───────────────────────────────────────────────────────────────────

export type ThemeState = {
  themeId: string;
  presetId: string | null;
  /** Control values keyed by control.key */
  values: Record<string, string | number | boolean>;
  fontSans: string;
  fontMono: string;
};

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

function useIsDark() {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    function check() {
      const attr = document.documentElement.getAttribute('data-appearance');
      if (attr === 'dark') return true;
      if (attr === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    setIsDark(check());
    const observer = new MutationObserver(() => setIsDark(check()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-appearance'],
    });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => setIsDark(check());
    mql.addEventListener('change', handler);
    return () => {
      observer.disconnect();
      mql.removeEventListener('change', handler);
    };
  }, []);
  return isDark;
}

// ── Component ───────────────────────────────────────────────────────────────

export function CustomizePage() {
  const isDark = useIsDark();
  const [state, setState] = useState<ThemeState>(() => ({
    themeId: 'modern',
    presetId: 'zinc',
    values: getDefaultValues(modernTheme),
    fontSans: '',
    fontMono: '',
  }));

  const theme = themes.find((t) => t.id === state.themeId) ?? modernTheme;

  // Re-apply preset when theme or dark mode changes
  useEffect(() => {
    const currentTheme = themes.find((t) => t.id === state.themeId) ?? modernTheme;
    const presetId = state.presetId;
    if (presetId && currentTheme.presets?.[presetId]) {
      const preset = currentTheme.presets[presetId];
      const presetTokens = isDark ? preset.dark : preset.light;

      setState((prev) => {
        const newValues = { ...prev.values };
        // Apply preset colors to matching control keys
        for (const control of currentTheme.controls) {
          if (control.type === 'color' && presetTokens[control.token] !== undefined) {
            newValues[control.key] = presetTokens[control.token];
          }
        }
        return { ...prev, values: newValues };
      });
    }
  }, [isDark, state.themeId, state.presetId]);

  // Load Google Fonts
  useEffect(() => {
    [state.fontSans, state.fontMono].filter(Boolean).forEach((font) => {
      const url = googleFontUrls[font];
      if (!url) return;
      const id = `gfont-${font.replace(/[^a-z]/gi, '')}`;
      if (document.getElementById(id)) return;
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = url;
      document.head.appendChild(link);
    });
  }, [state.fontSans, state.fontMono]);

  // Build preview style from theme tokens + control overrides
  const previewStyle = useMemo(() => {
    // Start with theme base tokens
    const baseTokens = isDark ? { ...theme.tokens.dark } : { ...theme.tokens.light };

    // Apply control overrides on top
    for (const control of theme.controls) {
      const value = state.values[control.key];
      if (value === undefined) continue;

      if (control.type === 'color' && typeof value === 'string') {
        baseTokens[control.token] = value;
        // Apply derived tokens
        if (control.derive) {
          for (const [derivedToken, deriveFn] of Object.entries(control.derive)) {
            baseTokens[derivedToken] = deriveFn(value);
          }
        }
      } else if (control.type === 'slider' && typeof value === 'number') {
        for (const [tokenKey, transformFn] of Object.entries(control.tokens)) {
          baseTokens[tokenKey] = transformFn(value);
        }
      } else if (control.type === 'toggle' && typeof value === 'boolean') {
        for (const [tokenKey, { on, off }] of Object.entries(control.tokens)) {
          baseTokens[tokenKey] = value ? on : off;
        }
      } else if (control.type === 'select' && typeof value === 'string') {
        baseTokens[control.token] = value;
      }
    }

    // Also sync surface tokens with color tokens for the preview
    // (surface bg/border should match colors.bgBase/border when theme sets them)
    if (baseTokens['colors.bgBase'] && !baseTokens['surface.bg'] && theme.id === 'modern') {
      baseTokens['surface.bg'] = baseTokens['colors.bgBase'];
    }
    if (
      baseTokens['colors.border'] &&
      !baseTokens['surface.borderColor'] &&
      theme.id === 'modern'
    ) {
      baseTokens['surface.borderColor'] = baseTokens['colors.border'];
    }

    // Resolve semantic keys → compiled CSS variable names
    const resolved = resolveTokens(baseTokens);

    // Add font overrides
    if (state.fontSans) {
      resolved['fontFamily'] = state.fontSans;
    }

    // Add globals.css vars for site chrome
    if (baseTokens['colors.accent']) resolved['--accent'] = baseTokens['colors.accent'];
    if (baseTokens['colors.accentFg']) resolved['--accent-fg'] = baseTokens['colors.accentFg'];
    if (baseTokens['colors.bgBase']) resolved['--bg-base'] = baseTokens['colors.bgBase'];
    if (baseTokens['colors.bgSubtle']) resolved['--bg-subtle'] = baseTokens['colors.bgSubtle'];
    if (baseTokens['colors.fgBase']) resolved['--fg-base'] = baseTokens['colors.fgBase'];
    if (baseTokens['colors.fgMuted']) resolved['--fg-muted'] = baseTokens['colors.fgMuted'];
    if (baseTokens['colors.border']) resolved['--border'] = baseTokens['colors.border'];

    return resolved;
  }, [theme, state.values, state.fontSans, isDark]);

  function handleThemeChange(themeId: string) {
    const newTheme = themes.find((t) => t.id === themeId) ?? modernTheme;
    const firstPreset = newTheme.presets ? Object.keys(newTheme.presets)[0] : null;
    setState({
      themeId,
      presetId: firstPreset,
      values: getDefaultValues(newTheme),
      fontSans: state.fontSans,
      fontMono: state.fontMono,
    });
  }

  function handleCopyCss() {
    const baseTokens = isDark ? { ...theme.tokens.dark } : { ...theme.tokens.light };
    // Apply control overrides
    for (const control of theme.controls) {
      const value = state.values[control.key];
      if (value === undefined) continue;
      if (control.type === 'color' && typeof value === 'string') {
        baseTokens[control.token] = value;
        if (control.derive) {
          for (const [k, fn] of Object.entries(control.derive)) baseTokens[k] = fn(value);
        }
      } else if (control.type === 'slider' && typeof value === 'number') {
        for (const [k, fn] of Object.entries(control.tokens)) baseTokens[k] = fn(value);
      }
    }
    const css = generateCssExport(theme.name, baseTokens, theme.tokens.dark);
    navigator.clipboard.writeText(css);
  }

  const isGlass = theme.id === 'liquid-glass';
  const isNeumorph = theme.id === 'neumorph';
  const isClay = theme.id === 'claymorphic';
  const previewClasses = [
    'customize-preview',
    isGlass ? 'customize-preview-glass' : '',
    isNeumorph ? 'customize-preview-neumorph' : '',
    isClay ? 'customize-preview-clay' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="customize-layout">
      <aside className="customize-panel">
        <ControlsPanel
          themes={themes}
          theme={theme}
          state={state}
          isDark={isDark}
          onChange={setState}
          onThemeChange={handleThemeChange}
          onCopyCss={handleCopyCss}
        />
      </aside>
      <main className={previewClasses} style={previewStyle}>
        <ComponentPreview />
      </main>
    </div>
  );
}
