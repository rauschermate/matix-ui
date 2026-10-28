'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { modernTheme } from '@matix/tokens/themes/modern';
import { liquidGlassTheme } from '@matix/tokens/themes/liquid-glass';
import { skeuomorphicTheme } from '@matix/tokens/themes/skeuomorphic';
import { claymorphicTheme } from '@matix/tokens/themes/claymorphic';
import type { ThemeDefinition } from '@matix/tokens/themes/types';
import { baseColorPalette } from '@matix/tokens/base-palette';
import { primaryScale, baseScale } from '@matix/tokens/derive';
import { resolveTokens, TOKEN_MAP } from '@/app/customize/token-resolver';
import { visibleThemes } from '@/lib/feature-flags';

const themes: ThemeDefinition[] = visibleThemes([
  modernTheme,
  liquidGlassTheme,
  skeuomorphicTheme,
  claymorphicTheme,
]);
const STORAGE_KEY = 'theme';
const PREV_VARS_KEY = 'siteThemeVars';

/**
 * Chromium-only refraction (progressive enhancement): themes listed here get
 * ` url(#<filterId>)` appended to their `surface.blur` backdrop-filter,
 * referencing the SVG displacement filter that <GlassRefractDefs /> renders
 * in the root layout. Gated on `data-bfurl="1"`, set by the layout's inline
 * bootstrap after a Blink sniff — url() in backdrop-filter is Blink-only and
 * INVALIDATES the whole property on Safari/Firefox, so it must never reach
 * them. Any theme can opt in by adding its id here.
 */
const REFRACTION_FILTERS: Record<string, string> = {
  'liquid-glass': 'mtx-glass-refract',
};

export const SITE_THEMES = themes;

function detectAppearance(): 'light' | 'dark' {
  const attr = document.documentElement.getAttribute('data-appearance');
  if (attr === 'dark') return 'dark';
  if (attr === 'light') return 'light';
  const stored = localStorage.getItem('appearance');
  if (stored === 'dark') return 'dark';
  if (stored === 'light') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyThemeVars(themeId: string) {
  const html = document.documentElement;
  const theme = themes.find((t) => t.id === themeId) ?? modernTheme;
  const isDark = detectAppearance() === 'dark';
  const tokens = isDark ? theme.tokens.dark : theme.tokens.light;

  // Appearance floor: base tokens encode their dark value via
  // `@media (prefers-color-scheme: dark)`, which follows the OS — not our
  // `data-appearance` toggle. Applying the full palette for the active
  // appearance (theme tokens layered on top) makes EVERY token follow the
  // toggle, not just the subset a theme overrides. Skipped under forced-colors
  // so we don't clobber the OS-provided system colors (`Canvas`/`CanvasText`).
  const forcedColors = window.matchMedia('(forced-colors: active)').matches;
  const floor = forcedColors ? {} : isDark ? baseColorPalette.dark : baseColorPalette.light;
  const merged = { ...floor, ...tokens };

  // `--mtx-primary-*` / `--mtx-base-*` are a documented escape hatch for app
  // code, but only the customize page ran the derive maps that produce them —
  // so everywhere else they resolved to nothing. Derive them from whatever the
  // active theme settled on. The seed may be a `var()` rather than a literal
  // (the appearance floor references the compiled seed variable); `color-mix()`
  // takes either. Spread first so a theme that pins a step still wins.
  const scales: Record<string, string> = {};
  const primarySeed = merged['colors.primary'];
  if (primarySeed) Object.assign(scales, primaryScale(primarySeed));
  const baseSeed = merged['--mtx-base'];
  if (baseSeed) Object.assign(scales, baseScale(baseSeed));

  const resolved = resolveTokens({ ...scales, ...merged });

  const refractionId = REFRACTION_FILTERS[theme.id];
  if (refractionId && html.dataset.bfurl === '1') {
    const blurVar = TOKEN_MAP['surface.blur'];
    if (blurVar && resolved[blurVar]) {
      resolved[blurVar] += ` url(#${refractionId})`;
    }
  }

  const prev = html.dataset[PREV_VARS_KEY];
  if (prev) {
    for (const name of Object.keys(JSON.parse(prev))) {
      html.style.removeProperty(name);
    }
  }
  for (const [name, value] of Object.entries(resolved)) {
    html.style.setProperty(name, value);
  }
  html.dataset[PREV_VARS_KEY] = JSON.stringify(resolved);
  html.setAttribute('data-theme', themeId);
}

export function useSiteTheme() {
  const [themeId, setThemeId] = useState<string>('modern');
  const themeIdRef = useRef(themeId);
  themeIdRef.current = themeId;

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const initial = stored && themes.some((t) => t.id === stored) ? stored : 'modern';
    setThemeId(initial);
    applyThemeVars(initial);

    const reapply = () => applyThemeVars(themeIdRef.current);
    const observer = new MutationObserver(reapply);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-appearance'],
    });
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener('change', reapply);
    const forcedMql = window.matchMedia('(forced-colors: active)');
    forcedMql.addEventListener('change', reapply);
    return () => {
      observer.disconnect();
      mql.removeEventListener('change', reapply);
      forcedMql.removeEventListener('change', reapply);
    };
  }, []);

  const setTheme = useCallback((next: string) => {
    if (!themes.some((t) => t.id === next)) return;
    setThemeId(next);
    localStorage.setItem(STORAGE_KEY, next);
    applyThemeVars(next);
  }, []);

  return { themeId, setTheme, themes };
}
