/**
 * Plain light/dark mirror of the appearance-varying token values in
 * `colors.stylex.ts` and `surface.stylex.ts`.
 *
 * WHY THIS EXISTS
 * Those tokens encode their dark value as `@media (prefers-color-scheme: dark)`,
 * which follows the OS/browser setting — NOT the app's `data-appearance` toggle.
 * The docs site drives appearance via `data-appearance` + inline CSS vars
 * (see `lib/use-site-theme.ts`), and a theme only sets inline vars for the subset
 * of tokens it lists. Any token a theme omits therefore falls through to the OS
 * media query, so it shows the wrong value whenever the site appearance is forced
 * opposite to the OS (e.g. dark OS + "light" appearance → `bgMuted` reads #27272a).
 *
 * `use-site-theme` applies this palette as a floor for the active appearance, with
 * the theme's own tokens layered on top, so EVERY token follows the toggle.
 *
 * Keys use the `group.token` form consumed by `resolveTokens` (token-resolver.ts).
 * Keep in sync with the source token files — `base-palette.test.ts` asserts the
 * color key set matches `colors.stylex.ts` exactly.
 */
export interface AppearancePalette {
  light: Record<string, string>;
  dark: Record<string, string>;
}

export const baseColorPalette: AppearancePalette = {
  light: {
    // Backgrounds
    'colors.bgBase': '#ffffff',
    'colors.bgSubtle': '#f4f4f5',
    'colors.bgMuted': '#e4e4e7',
    'colors.bgInverse': '#09090b',
    // Foregrounds
    'colors.fgBase': '#09090b',
    'colors.fgSubtle': '#3f3f46',
    'colors.fgMuted': '#71717a',
    'colors.fgInverse': '#fafafa',
    // Accent
    'colors.accent': '#18181b',
    'colors.accentFg': '#fafafa',
    'colors.accentHover': '#27272a',
    'colors.accentActive': '#3f3f46',
    // Semantic
    'colors.destructive': '#c41c1c',
    'colors.destructiveFg': '#ffffff',
    'colors.destructiveBg': '#fef2f2',
    'colors.success': '#166534',
    'colors.successFg': '#ffffff',
    'colors.successBg': '#f0fdf4',
    'colors.warning': '#92400e',
    'colors.warningFg': '#ffffff',
    'colors.warningBg': '#fffbeb',
    'colors.info': '#1e40af',
    'colors.infoFg': '#ffffff',
    'colors.infoBg': '#eff6ff',
    // Borders
    'colors.border': '#e4e4e7',
    'colors.borderSubtle': '#f4f4f5',
    'colors.borderStrong': '#a1a1aa',
    'colors.borderFocus': '#18181b',
    // Overlay
    'colors.overlay': 'rgba(0,0,0,0.5)',
    // Surface (appearance-varying subset)
    'surface.bg': '#ffffff',
    'surface.bgSubtle': '#f4f4f5',
    'surface.borderColor': '#e4e4e7',
  },
  dark: {
    // Backgrounds
    'colors.bgBase': '#09090b',
    'colors.bgSubtle': '#18181b',
    'colors.bgMuted': '#27272a',
    'colors.bgInverse': '#fafafa',
    // Foregrounds
    'colors.fgBase': '#fafafa',
    'colors.fgSubtle': '#d4d4d8',
    'colors.fgMuted': '#a1a1aa',
    'colors.fgInverse': '#09090b',
    // Accent
    'colors.accent': '#fafafa',
    'colors.accentFg': '#09090b',
    'colors.accentHover': '#e4e4e7',
    'colors.accentActive': '#d4d4d8',
    // Semantic
    'colors.destructive': '#f87171',
    'colors.destructiveFg': '#09090b',
    'colors.destructiveBg': '#2d1a1a',
    'colors.success': '#4ade80',
    'colors.successFg': '#09090b',
    'colors.successBg': '#14281e',
    'colors.warning': '#fbbf24',
    'colors.warningFg': '#09090b',
    'colors.warningBg': '#29200a',
    'colors.info': '#60a5fa',
    'colors.infoFg': '#09090b',
    'colors.infoBg': '#0f1e38',
    // Borders
    'colors.border': '#27272a',
    'colors.borderSubtle': '#18181b',
    'colors.borderStrong': '#52525b',
    'colors.borderFocus': '#fafafa',
    // Overlay
    'colors.overlay': 'rgba(0,0,0,0.75)',
    // Surface (appearance-varying subset)
    'surface.bg': '#09090b',
    'surface.bgSubtle': '#18181b',
    'surface.borderColor': '#27272a',
  },
};
