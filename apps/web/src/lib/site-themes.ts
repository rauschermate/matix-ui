import { swissTheme } from '@matixui/tokens/themes/swiss';
import { modernTheme } from '@matixui/tokens/themes/modern';
import { liquidGlassTheme } from '@matixui/tokens/themes/liquid-glass';
import { skeuomorphicTheme } from '@matixui/tokens/themes/skeuomorphic';
import { claymorphicTheme } from '@matixui/tokens/themes/claymorphic';
import type { ThemeDefinition } from '@matixui/tokens/themes/types';
import { visibleThemes } from '@/lib/feature-flags';

/**
 * The themes this build offers: the picker, the customize page and the
 * layout's pre-paint allowlist all read this one list. The experimental-theme
 * flag is applied here, once, so a production build cannot offer a theme in
 * one place and hide it in another.
 */
export const SITE_THEMES: ThemeDefinition[] = visibleThemes([
  swissTheme,
  modernTheme,
  liquidGlassTheme,
  skeuomorphicTheme,
  claymorphicTheme,
]);

export const DEFAULT_THEME_ID = swissTheme.id;

/**
 * Themes whose presets pin `colors.*` neutrals but leave `surface.*` alone.
 * A new theme opts in by adding its id here.
 */
export const SURFACE_MIRROR_THEME_IDS = new Set(['swiss']);

const SURFACE_MIRROR: ReadonlyArray<readonly [string, string]> = [
  ['colors.bgBase', 'surface.bg'],
  ['colors.bgSubtle', 'surface.bgSubtle'],
  ['colors.border', 'surface.borderColor'],
];

/**
 * Carry a preset's pinned neutrals onto the matching surface tokens.
 *
 * The Base control derives `colors.*` and `surface.*` from one seed, and a
 * preset pin on `colors.bgSubtle` stands while the control is untouched —
 * but nothing pins `surface.bgSubtle`, so the surface keeps the DERIVED
 * value. A preset's hand-picked `#0f172a` then repaints the page while the
 * pill tab trough and every card stay on the formula.
 *
 * Keyed on the pin still standing (`tokens[from] === pinned`), not on the
 * surface token being unset: the derivation always sets it, so a guard on
 * "unset" never fires. Once the user moves the seed the derivation owns both
 * sides again and the pin no longer stands, so nothing is mirrored.
 */
export function mirrorSurfacePins(
  themeId: string,
  presetTokens: Record<string, string>,
  tokens: Record<string, string>,
): void {
  if (!SURFACE_MIRROR_THEME_IDS.has(themeId)) return;
  for (const [from, to] of SURFACE_MIRROR) {
    const pinned = presetTokens[from];
    if (pinned !== undefined && presetTokens[to] === undefined && tokens[from] === pinned) {
      tokens[to] = pinned;
    }
  }
}

/** Resolve a stored theme id to a live one, or to the default. */
export function normalizeThemeId(stored: string | null | undefined): string {
  if (!stored) return DEFAULT_THEME_ID;
  return SITE_THEMES.some((theme) => theme.id === stored) ? stored : DEFAULT_THEME_ID;
}
