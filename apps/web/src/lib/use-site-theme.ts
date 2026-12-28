'use client';

import { useSyncExternalStore } from 'react';
import { baseColorPalette } from '@matixui/tokens/base-palette';
import { primaryScale, baseScale } from '@matixui/tokens/derive';
import { resolveTokens, TOKEN_MAP } from '@/app/customize/token-resolver';
import { SITE_THEMES, DEFAULT_THEME_ID, normalizeThemeId } from '@/lib/site-themes';
import {
  adjustmentTokens,
  getAdjustmentMode,
  subscribeAdjustmentMode,
} from '@/lib/theme-adjustment';

const themes = SITE_THEMES;
const DEFAULT_THEME = themes.find((t) => t.id === DEFAULT_THEME_ID) ?? themes[0];
const STORAGE_KEY = 'theme';

let currentThemeId: string | undefined;
let appliedVars: string[] = [];
let appliedKey = '';
let refractionDefsMounted = false;
const listeners = new Set<() => void>();

/**
 * Chromium-only refraction (progressive enhancement): themes listed here get
 * ` url(#<filterId>)` appended to their `surface.blur` backdrop-filter,
 * referencing the SVG displacement filter that <GlassRefractDefs /> renders.
 * Gated on `data-bfurl="1"`, set by the layout's inline bootstrap after a
 * Blink sniff — url() in backdrop-filter is Blink-only and INVALIDATES the
 * whole property on Safari/Firefox, so it must never reach them. Any theme
 * can opt in by adding its id here.
 *
 * <GlassRefract /> loads the defs only while such a theme is active, and the
 * url() waits until they are in the DOM: in Blink, a url() that points to no
 * element can drop the whole backdrop-filter, blur included.
 */
const REFRACTION_FILTERS: Record<string, string> = {
  'liquid-glass': 'mtx-glass-refract',
};

/** The refraction filter id the theme uses in this browser, if any. */
export function refractionFilterFor(themeId: string): string | undefined {
  const filterId = REFRACTION_FILTERS[themeId];
  return filterId && document.documentElement.dataset.bfurl === '1' ? filterId : undefined;
}

export function setRefractionDefsMounted(mounted: boolean) {
  refractionDefsMounted = mounted;
  reapply();
}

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
  const theme = themes.find((t) => t.id === themeId) ?? DEFAULT_THEME;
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
  const refractionId = refractionDefsMounted ? refractionFilterFor(theme.id) : undefined;

  // `useAppearance` writes `data-appearance` on mount even when the value does
  // not change, and the observer fires for each write.
  const adjustment = getAdjustmentMode();
  const key = `${themeId}:${isDark}:${forcedColors}:${refractionId}:${adjustment}`;
  if (key === appliedKey) return;
  appliedKey = key;

  const merged = { ...floor, ...tokens, ...adjustmentTokens(theme, adjustment, isDark) };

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

  if (refractionId) {
    const blurVar = TOKEN_MAP['surface.blur'];
    if (blurVar && resolved[blurVar] && resolved[blurVar] !== 'none') {
      resolved[blurVar] += ` url(#${refractionId})`;
    }
  }

  for (const name of appliedVars) {
    if (!(name in resolved)) html.style.removeProperty(name);
  }
  for (const [name, value] of Object.entries(resolved)) {
    html.style.setProperty(name, value);
  }
  appliedVars = Object.keys(resolved);
  html.setAttribute('data-theme', themeId);
}

function reapply() {
  applyThemeVars(getSiteThemeId());
}

let stopWatching: (() => void) | null = null;

function startWatching() {
  reapply();
  const observer = new MutationObserver(reapply);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-appearance'],
  });
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  mql.addEventListener('change', reapply);
  const stopAdjustments = subscribeAdjustmentMode(reapply);
  stopWatching = () => {
    observer.disconnect();
    mql.removeEventListener('change', reapply);
    stopAdjustments();
  };
}

/** The active site theme id. The default on the server. */
export function getSiteThemeId(): string {
  if (typeof window === 'undefined') return DEFAULT_THEME_ID;
  currentThemeId ??= normalizeThemeId(localStorage.getItem(STORAGE_KEY));
  return currentThemeId;
}

/**
 * Calls `listener` after each theme change. The first subscriber applies the
 * theme variables to <html> and keeps them in step with the appearance.
 */
export function subscribeSiteTheme(listener: () => void): () => void {
  listeners.add(listener);
  if (!stopWatching) startWatching();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && stopWatching) {
      stopWatching();
      stopWatching = null;
    }
  };
}

function setSiteTheme(next: string) {
  if (!themes.some((t) => t.id === next) || next === getSiteThemeId()) return;
  currentThemeId = next;
  localStorage.setItem(STORAGE_KEY, next);
  applyThemeVars(next);
  for (const listener of listeners) listener();
}

const getServerThemeId = () => DEFAULT_THEME_ID;

export function useSiteTheme() {
  const themeId = useSyncExternalStore(subscribeSiteTheme, getSiteThemeId, getServerThemeId);
  return { themeId, setTheme: setSiteTheme, themes };
}
