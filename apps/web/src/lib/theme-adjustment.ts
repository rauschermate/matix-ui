import { useSyncExternalStore } from 'react';
import type { ThemeAdjustment, ThemeDefinition } from '@matixui/tokens/themes/types';

const MORE_CONTRAST = '(prefers-contrast: more)';
const LESS_TRANSPARENCY = '(prefers-reduced-transparency: reduce)';
const FORCED_COLORS = '(forced-colors: active)';

type Mode = 'moreContrast' | 'reducedTransparency' | null;

const matches = (query: string) => window.matchMedia(query).matches;

/**
 * The site writes theme tokens as inline styles, which beat the media queries
 * in the theme's own stylesheets. So it picks the adjustment in JS, with the
 * same order as `scripts/generate-theme-css.mjs`.
 */
export function getAdjustmentMode(): Mode {
  if (matches(FORCED_COLORS)) return null;
  if (matches(MORE_CONTRAST)) return 'moreContrast';
  return matches(LESS_TRANSPARENCY) ? 'reducedTransparency' : null;
}

export function subscribeAdjustmentMode(listener: () => void): () => void {
  const queries = [MORE_CONTRAST, LESS_TRANSPARENCY, FORCED_COLORS].map((q) =>
    window.matchMedia(q),
  );
  for (const query of queries) query.addEventListener('change', listener);
  return () => {
    for (const query of queries) query.removeEventListener('change', listener);
  };
}

export function useAdjustmentMode(): Mode {
  return useSyncExternalStore(subscribeAdjustmentMode, getAdjustmentMode, () => null);
}

export function adjustmentTokens(
  theme: ThemeDefinition,
  mode: Mode,
  isDark: boolean,
): Record<string, string> {
  const adjustment: ThemeAdjustment | undefined = mode ? theme[mode] : undefined;
  return adjustment?.tokens[isDark ? 'dark' : 'light'] ?? {};
}
