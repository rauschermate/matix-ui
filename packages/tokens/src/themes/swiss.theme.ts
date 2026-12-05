/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: swiss.ts
 * Regenerate: bun run gen:theme-css
 *
 * StyleX token overrides for the Swiss theme — the half of the theme
 * that static CSS cannot express, because `defineVars` names are hashed at
 * compile time. Surface components (Card, Dialog, Popover, Menu, Toast,
 * Drawer, Select) read those tokens, so without this they stay unthemed.
 *
 * This theme sets no `--mtx-*` component hooks, so it ships no stylesheet
 * and there is nothing to import alongside — these token overrides are the
 * whole theme. Apply them on the element or an ancestor:
 *
 *   import { swissTokens } from '@matixui/tokens/themes/swiss.theme';
 *
 *   <div {...stylex.props(...swissTokens)}>
 *
 * Dark mode follows `prefers-color-scheme`, as the base tokens do.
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
const HC = '@media (forced-colors: active)';

export const swissCharts: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: { default: '#2a78d6', [DARK]: '#3987e5', [HC]: 'CanvasText' },
  series2: { default: '#1baf7a', [DARK]: '#199e70', [HC]: 'LinkText' },
  series3: { default: '#eda100', [DARK]: '#c98500', [HC]: 'Highlight' },
  series4: { default: '#008300', [HC]: 'GrayText' },
  series5: { default: '#4a3aa7', [DARK]: '#9085e9', [HC]: 'CanvasText' },
  series6: { default: '#e34948', [DARK]: '#e66767', [HC]: 'LinkText' },
  series7: { default: '#e87ba4', [DARK]: '#d55181', [HC]: 'Highlight' },
  series8: { default: '#eb6834', [DARK]: '#d95926', [HC]: 'GrayText' },
});

export const swissColors: Theme<typeof colors> = stylex.createTheme(colors, {
  primary: { default: '#18181b', [DARK]: '#fafafa', [HC]: 'Highlight' },
  onPrimary: { default: '#fafafa', [DARK]: '#09090b', [HC]: 'HighlightText' },
  primaryHover: { default: '#3f3f46', [DARK]: '#e4e4e7', [HC]: 'Highlight' },
  primaryActive: { default: '#52525b', [DARK]: '#d4d4d8', [HC]: 'Highlight' },
  bgBase: { default: '#ffffff', [DARK]: '#09090b', [HC]: 'Canvas' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#18181b', [HC]: 'Canvas' },
  fgBase: { default: '#09090b', [DARK]: '#fafafa', [HC]: 'CanvasText' },
  fgMuted: { default: '#71717a', [DARK]: '#a1a1aa', [HC]: 'CanvasText' },
  border: { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText' },
});

export const swissSurface: Theme<typeof surface> = stylex.createTheme(surface, {
  bg: { default: '#ffffff', [DARK]: '#09090b', [HC]: 'Canvas' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#18181b', [HC]: 'Canvas' },
  blur: 'none',
  borderColor: { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText' },
  borderWidth: '1px',
  shadow: 'none',
  innerGlow: 'none',
});

/** Convenience tuple — spread into stylex.props(). */
export const swissTokens: readonly [
  Theme<typeof charts>,
  Theme<typeof colors>,
  Theme<typeof surface>,
] = [swissCharts, swissColors, swissSurface];
