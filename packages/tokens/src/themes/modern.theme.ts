/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: modern.ts
 * Regenerate: bun run gen:theme-css
 *
 * StyleX token overrides for the Modern theme — the half of the theme
 * that static CSS cannot express, because `defineVars` names are hashed at
 * compile time. Surface components (Card, Dialog, Popover, Menu, Toast,
 * Drawer, Select) read those tokens, so without this they stay unthemed.
 *
 * Apply it alongside the stylesheet, on the same element or an ancestor —
 * both are needed, and the values here reference variables the stylesheet
 * defines:
 *
 *   import '@matix/tokens/themes/modern.css';
 *   import { modernTokens } from '@matix/tokens/themes/modern.theme';
 *
 *   <div data-theme="modern" {...stylex.props(...modernTokens)}>
 *
 * The `data-theme` attribute activates the stylesheet's `--mtx-*` hooks;
 * the class activates these token overrides. Dark mode follows
 * `prefers-color-scheme`, as the base tokens do.
 *
 * Note: createTheme has strict static analysis — import this module directly,
 * never through a barrel, or the compiler won't resolve it.
 */
import * as stylex from '@stylexjs/stylex';
import type { Theme } from '@stylexjs/stylex';
import { charts } from '../charts.stylex';
import { colors } from '../colors.stylex';
import { surface } from '../surface.stylex';

const DARK = '@media (prefers-color-scheme: dark)';

export const modernCharts: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: { default: '#2a78d6', [DARK]: '#3987e5' },
  series2: { default: '#1baf7a', [DARK]: '#199e70' },
  series3: { default: '#eda100', [DARK]: '#c98500' },
  series4: '#008300',
  series5: { default: '#4a3aa7', [DARK]: '#9085e9' },
  series6: { default: '#e34948', [DARK]: '#e66767' },
  series7: { default: '#e87ba4', [DARK]: '#d55181' },
  series8: { default: '#eb6834', [DARK]: '#d95926' },
});

export const modernColors: Theme<typeof colors> = stylex.createTheme(colors, {
  primary: { default: '#18181b', [DARK]: '#fafafa' },
  onPrimary: { default: '#fafafa', [DARK]: '#09090b' },
  primaryHover: { default: '#3f3f46', [DARK]: '#e4e4e7' },
  primaryActive: { default: '#52525b', [DARK]: '#d4d4d8' },
  bgBase: { default: '#ffffff', [DARK]: '#09090b' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#18181b' },
  fgBase: { default: '#09090b', [DARK]: '#fafafa' },
  fgMuted: { default: '#71717a', [DARK]: '#a1a1aa' },
  border: { default: '#e4e4e7', [DARK]: '#27272a' },
});

export const modernSurface: Theme<typeof surface> = stylex.createTheme(surface, {
  bg: { default: '#ffffff', [DARK]: '#09090b' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#18181b' },
  blur: 'none',
  borderColor: { default: '#e4e4e7', [DARK]: '#27272a' },
  borderWidth: '1px',
  shadow: 'none',
  innerGlow: 'none',
});

/** Convenience tuple — spread into stylex.props(). */
export const modernTokens: readonly [
  Theme<typeof charts>,
  Theme<typeof colors>,
  Theme<typeof surface>,
] = [modernCharts, modernColors, modernSurface];
