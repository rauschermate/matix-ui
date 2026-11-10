/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: colors.stylex.ts, seeds.stylex.ts, surface.stylex.ts
 * Regenerate: bun run gen:base-palette
 *
 * Plain light/dark mirror of the appearance-varying token values.
 *
 * WHY THIS EXISTS
 * The compiled tokens encode their dark value as
 * `@media (prefers-color-scheme: dark)`, which follows the OS/browser setting
 * — NOT the app's `data-appearance` toggle. The docs site drives appearance
 * via `data-appearance` + inline CSS vars (see `lib/use-site-theme.ts`), and
 * a theme only sets inline vars for the subset of tokens it lists. Any token
 * a theme omits would fall through to the OS media query and show the wrong
 * value whenever the site appearance is forced opposite to the OS.
 * `use-site-theme` applies this palette as a floor for the active appearance,
 * with the theme's own tokens layered on top, so EVERY token follows the
 * toggle. Keys use the `group.token` form consumed by `resolveTokens`.
 */
import { seeds } from './seeds.stylex';

export interface AppearancePalette {
  light: Record<string, string>;
  dark: Record<string, string>;
}

export const baseColorPalette: AppearancePalette = {
  light: {
    // Seeds (per-appearance pins so derived formulas follow the toggle)
    'seeds.primary': '#18181b',
    'seeds.destructive': '#c41c1c',
    'seeds.success': '#166534',
    'seeds.warning': '#92400e',
    'seeds.info': '#1e40af',
    // Colors
    'colors.bgBase': '#ffffff',
    'colors.bgSubtle': '#f4f4f5',
    'colors.bgMuted': '#e4e4e7',
    'colors.bgInverse': '#09090b',
    'colors.fgBase': '#09090b',
    'colors.fgSubtle': '#3f3f46',
    'colors.fgMuted': '#71717a',
    'colors.fgInverse': '#fafafa',
    'colors.primary': `color-mix(in oklab, ${seeds.primary} 88%, oklch(from ${seeds.primary} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    'colors.onPrimary': `oklch(from ${seeds.primary} calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`,
    'colors.primaryHover': `color-mix(in oklab, ${seeds.primary} 78%, oklch(from ${seeds.primary} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    'colors.primaryActive': `color-mix(in oklab, ${seeds.primary} 68%, oklch(from ${seeds.primary} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    'colors.destructive': `${seeds.destructive}`,
    'colors.destructiveHover': `color-mix(in oklab, ${seeds.destructive} 88%, oklch(from ${seeds.destructive} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    'colors.destructiveActive': `color-mix(in oklab, ${seeds.destructive} 76%, oklch(from ${seeds.destructive} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
    'colors.onDestructive': `oklch(from ${seeds.destructive} calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`,
    'colors.destructiveBg': `color-mix(in oklab, ${seeds.destructive} 8%, #ffffff)`,
    'colors.success': `${seeds.success}`,
    'colors.successBg': `color-mix(in oklab, ${seeds.success} 8%, #ffffff)`,
    'colors.warning': `${seeds.warning}`,
    'colors.warningBg': `color-mix(in oklab, ${seeds.warning} 8%, #ffffff)`,
    'colors.info': `${seeds.info}`,
    'colors.infoBg': `color-mix(in oklab, ${seeds.info} 8%, #ffffff)`,
    'colors.border': '#e4e4e7',
    'colors.borderSubtle': '#f4f4f5',
    'colors.borderStrong': '#71717a',
    'colors.borderFocus': '#18181b',
    'colors.overlay': 'rgba(0,0,0,0.5)',
    // Surface (appearance-varying subset)
    'surface.bg': '#ffffff',
    'surface.bgSubtle': '#f4f4f5',
    'surface.borderColor': '#e4e4e7',
  },
  dark: {
    // Seeds (per-appearance pins so derived formulas follow the toggle)
    'seeds.primary': '#fafafa',
    'seeds.destructive': '#f87171',
    'seeds.success': '#4ade80',
    'seeds.warning': '#fbbf24',
    'seeds.info': '#60a5fa',
    // Colors
    'colors.bgBase': '#09090b',
    'colors.bgSubtle': '#18181b',
    'colors.bgMuted': '#27272a',
    'colors.bgInverse': '#fafafa',
    'colors.fgBase': '#fafafa',
    'colors.fgSubtle': '#d4d4d8',
    'colors.fgMuted': '#a1a1aa',
    'colors.fgInverse': '#09090b',
    'colors.primary': `color-mix(in oklab, ${seeds.primary} 88%, oklch(from ${seeds.primary} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    'colors.onPrimary': `oklch(from ${seeds.primary} calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`,
    'colors.primaryHover': `color-mix(in oklab, ${seeds.primary} 78%, oklch(from ${seeds.primary} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    'colors.primaryActive': `color-mix(in oklab, ${seeds.primary} 68%, oklch(from ${seeds.primary} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    'colors.destructive': `${seeds.destructive}`,
    'colors.destructiveHover': `color-mix(in oklab, ${seeds.destructive} 88%, oklch(from ${seeds.destructive} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    'colors.destructiveActive': `color-mix(in oklab, ${seeds.destructive} 76%, oklch(from ${seeds.destructive} clamp(0, (0.80 - l) * infinity, 1) 0 h))`,
    'colors.onDestructive': `oklch(from ${seeds.destructive} calc(0.145 + clamp(0, (0.58 - l) * infinity, 1) * 0.84) 0 h)`,
    'colors.destructiveBg': `color-mix(in oklab, ${seeds.destructive} 32%, #000000)`,
    'colors.success': `${seeds.success}`,
    'colors.successBg': `color-mix(in oklab, ${seeds.success} 32%, #000000)`,
    'colors.warning': `${seeds.warning}`,
    'colors.warningBg': `color-mix(in oklab, ${seeds.warning} 32%, #000000)`,
    'colors.info': `${seeds.info}`,
    'colors.infoBg': `color-mix(in oklab, ${seeds.info} 32%, #000000)`,
    'colors.border': '#27272a',
    'colors.borderSubtle': '#18181b',
    'colors.borderStrong': '#71717a',
    'colors.borderFocus': '#fafafa',
    'colors.overlay': 'rgba(0,0,0,0.75)',
    // Surface (appearance-varying subset)
    'surface.bg': '#09090b',
    'surface.bgSubtle': '#18181b',
    'surface.borderColor': '#27272a',
  },
};
