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
 *   import '@matixui/tokens/themes/modern.css';
 *   import { modernTokens } from '@matixui/tokens/themes/modern.theme';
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
import { radii } from '../radii.stylex';
import { shadows } from '../shadows.stylex';
import { surface } from '../surface.stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC = '@media (forced-colors: active)';

export const modernCharts: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: { default: '#2a78d6', [DARK]: '#3987e5', [HC]: 'CanvasText' },
  series2: { default: '#1baf7a', [DARK]: '#199e70', [HC]: 'LinkText' },
  series3: { default: '#eda100', [DARK]: '#c98500', [HC]: 'Highlight' },
  series4: { default: '#008300', [HC]: 'GrayText' },
  series5: { default: '#4a3aa7', [DARK]: '#9085e9', [HC]: 'CanvasText' },
  series6: { default: '#e34948', [DARK]: '#e66767', [HC]: 'LinkText' },
  series7: { default: '#e87ba4', [DARK]: '#d55181', [HC]: 'Highlight' },
  series8: { default: '#eb6834', [DARK]: '#d95926', [HC]: 'GrayText' },
});

export const modernColors: Theme<typeof colors> = stylex.createTheme(colors, {
  bgBase: { default: '#fafafa', [DARK]: '#09090b', [HC]: 'Canvas' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#131316', [HC]: 'Canvas' },
  fgBase: { default: '#09090b', [DARK]: '#f4f4f5', [HC]: 'CanvasText' },
  fgMuted: { default: '#71717b', [DARK]: '#9f9fa9', [HC]: 'CanvasText' },
  border: { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText' },
  primary: { default: '#18181b', [DARK]: '#fafafa', [HC]: 'Highlight' },
  onPrimary: { default: '#fafafa', [DARK]: '#09090b', [HC]: 'HighlightText' },
  primaryHover: { default: '#18181b', [DARK]: '#fafafa', [HC]: 'Highlight' },
  primaryActive: { default: '#18181b', [DARK]: '#fafafa', [HC]: 'Highlight' },
});

export const modernRadii: Theme<typeof radii> = stylex.createTheme(radii, {
  xs: '2px',
  sm: '5px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '24px',
});

export const modernShadows: Theme<typeof shadows> = stylex.createTheme(shadows, {
  xs: { default: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', [DARK]: '0 1px 2px 0 rgba(0, 0, 0, 0.3)' },
  sm: {
    default: '0 0 1px 0.5px rgba(0, 0, 0, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    [DARK]: '0 0 1px 0.5px rgba(255, 255, 255, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.3)',
  },
  md: {
    default: '0 2px 4px -1px rgba(0, 0, 0, 0.06), 0 4px 8px -2px rgba(0, 0, 0, 0.05)',
    [DARK]: '0 2px 4px -1px rgba(0, 0, 0, 0.35), 0 4px 8px -2px rgba(0, 0, 0, 0.3)',
  },
  lg: {
    default: '0 4px 8px -2px rgba(0, 0, 0, 0.06), 0 12px 20px -6px rgba(0, 0, 0, 0.06)',
    [DARK]: '0 4px 8px -2px rgba(0, 0, 0, 0.4), 0 12px 20px -6px rgba(0, 0, 0, 0.35)',
  },
  xl: {
    default: '0 8px 16px -4px rgba(0, 0, 0, 0.05), 0 20px 25px -5px rgba(0, 0, 0, 0.04)',
    [DARK]: '0 8px 16px -4px rgba(0, 0, 0, 0.45), 0 20px 25px -5px rgba(0, 0, 0, 0.35)',
  },
});

export const modernSurface: Theme<typeof surface> = stylex.createTheme(surface, {
  bg: { default: '#ffffff', [DARK]: '#18181b', [HC]: 'Canvas' },
  bgSubtle: { default: '#f4f4f5', [DARK]: '#111114', [HC]: 'Canvas' },
  blur: 'none',
  borderColor: {
    default: 'rgba(10, 10, 10, 0.1)',
    [DARK]: 'rgba(255, 255, 255, 0.1)',
    [HC]: 'CanvasText',
  },
  borderWidth: '1px',
  shadow: {
    default: '0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 0 1px 0.5px rgba(0, 0, 0, 0.06)',
    [DARK]: '0 1px 2px 0 rgba(0, 0, 0, 0.32), 0 0 1px 0.5px rgba(255, 255, 255, 0.06)',
  },
  innerGlow: {
    default: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.6)',
    [DARK]: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
  },
});

/** Convenience tuple — spread into stylex.props(). */
export const modernTokens: readonly [
  Theme<typeof charts>,
  Theme<typeof colors>,
  Theme<typeof radii>,
  Theme<typeof shadows>,
  Theme<typeof surface>,
] = [modernCharts, modernColors, modernRadii, modernShadows, modernSurface];
