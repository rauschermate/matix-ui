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
import { seeds } from './seeds.stylex';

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
    // Seeds (per-appearance pins so derived formulas follow the toggle)
    'seeds.accent': '#18181b',
    'seeds.destructive': '#c41c1c',
    'seeds.success': '#166534',
    'seeds.warning': '#92400e',
    'seeds.info': '#1e40af',
    // Accent
    'colors.accent': `${seeds.accent}`,
    'colors.onAccent': '#fafafa',
    'colors.accentHover': `color-mix(in oklch shorter hue, ${seeds.accent} 88%, oklch(from ${seeds.accent} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    'colors.accentActive': `color-mix(in oklch shorter hue, ${seeds.accent} 76%, oklch(from ${seeds.accent} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    // Semantic
    'colors.destructive': `${seeds.destructive}`,
    'colors.destructiveHover': `color-mix(in oklch shorter hue, ${seeds.destructive} 88%, oklch(from ${seeds.destructive} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    'colors.destructiveActive': `color-mix(in oklch shorter hue, ${seeds.destructive} 76%, oklch(from ${seeds.destructive} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    'colors.onDestructive': '#ffffff',
    'colors.destructiveBg': `color-mix(in oklch shorter hue, ${seeds.destructive} 8%, #ffffff)`,
    'colors.success': `${seeds.success}`,
    'colors.successBg': `color-mix(in oklch shorter hue, ${seeds.success} 8%, #ffffff)`,
    'colors.warning': `${seeds.warning}`,
    'colors.warningBg': `color-mix(in oklch shorter hue, ${seeds.warning} 8%, #ffffff)`,
    'colors.info': `${seeds.info}`,
    'colors.infoBg': `color-mix(in oklch shorter hue, ${seeds.info} 8%, #ffffff)`,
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
    // Seeds (per-appearance pins so derived formulas follow the toggle)
    'seeds.accent': '#fafafa',
    'seeds.destructive': '#f87171',
    'seeds.success': '#4ade80',
    'seeds.warning': '#fbbf24',
    'seeds.info': '#60a5fa',
    // Accent
    'colors.accent': `${seeds.accent}`,
    'colors.onAccent': '#09090b',
    'colors.accentHover': `color-mix(in oklch shorter hue, ${seeds.accent} 88%, oklch(from ${seeds.accent} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    'colors.accentActive': `color-mix(in oklch shorter hue, ${seeds.accent} 76%, oklch(from ${seeds.accent} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    // Semantic
    'colors.destructive': `${seeds.destructive}`,
    'colors.destructiveHover': `color-mix(in oklch shorter hue, ${seeds.destructive} 88%, oklch(from ${seeds.destructive} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    'colors.destructiveActive': `color-mix(in oklch shorter hue, ${seeds.destructive} 76%, oklch(from ${seeds.destructive} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    'colors.onDestructive': '#09090b',
    'colors.destructiveBg': `color-mix(in oklch shorter hue, ${seeds.destructive} 32%, #000000)`,
    'colors.success': `${seeds.success}`,
    'colors.successBg': `color-mix(in oklch shorter hue, ${seeds.success} 32%, #000000)`,
    'colors.warning': `${seeds.warning}`,
    'colors.warningBg': `color-mix(in oklch shorter hue, ${seeds.warning} 32%, #000000)`,
    'colors.info': `${seeds.info}`,
    'colors.infoBg': `color-mix(in oklch shorter hue, ${seeds.info} 32%, #000000)`,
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
