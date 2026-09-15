/**
 * Liquid Glass, Skeuomorphic and Claymorphic are still in progress. The docs
 * site offers them in development and hides them in production builds.
 *
 * Set `NEXT_PUBLIC_MATIX_EXPERIMENTAL_THEMES=1` to show them in a production
 * build — a preview deploy, for example. Next.js inlines both values at build
 * time, so a bundle keeps the setting it was built with.
 */
export const EXPERIMENTAL_THEME_IDS = ['liquid-glass', 'skeuomorphic', 'claymorphic'];

export const experimentalThemesEnabled =
  process.env.NEXT_PUBLIC_MATIX_EXPERIMENTAL_THEMES === '1' ||
  process.env.NODE_ENV !== 'production';

/** Drops the experimental themes from a theme list when the flag is off. */
export function visibleThemes<T extends { id: string }>(themes: readonly T[]): T[] {
  if (experimentalThemesEnabled) return [...themes];
  return themes.filter((theme) => !EXPERIMENTAL_THEME_IDS.includes(theme.id));
}
