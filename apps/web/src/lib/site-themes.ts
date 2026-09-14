import { swissTheme } from '@matix/tokens/themes/swiss';
import { modernTheme } from '@matix/tokens/themes/modern';
import { liquidGlassTheme } from '@matix/tokens/themes/liquid-glass';
import { skeuomorphicTheme } from '@matix/tokens/themes/skeuomorphic';
import { claymorphicTheme } from '@matix/tokens/themes/claymorphic';
import type { ThemeDefinition } from '@matix/tokens/themes/types';

/** The themes the picker and the customize page both offer. */
export const SITE_THEMES: ThemeDefinition[] = [
  swissTheme,
  modernTheme,
  liquidGlassTheme,
  skeuomorphicTheme,
  claymorphicTheme,
];

export const DEFAULT_THEME_ID = swissTheme.id;

/**
 * Themes whose presets set `colors.*` but leave `surface.*` alone.
 *
 * The customize preview mirrors `colors.bgBase` and `colors.border` onto the
 * surface tokens for these ids. Without the mirror a preset repaints the page
 * but leaves every card on the theme's own default surface. A new theme opts
 * in by adding its id here.
 */
export const SURFACE_MIRROR_THEME_IDS = new Set(['swiss']);

/** Resolve a stored theme id to a live one, or to the default. */
export function normalizeThemeId(stored: string | null | undefined): string {
  if (!stored) return DEFAULT_THEME_ID;
  return SITE_THEMES.some((theme) => theme.id === stored) ? stored : DEFAULT_THEME_ID;
}
