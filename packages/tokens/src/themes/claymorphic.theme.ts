/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: claymorphic.ts
 * Regenerate: bun run gen:theme-css
 *
 * StyleX token overrides for the Claymorphic theme — the half of the theme
 * that static CSS cannot express, because `defineVars` names are hashed at
 * compile time. Surface components (Card, Dialog, Popover, Menu, Toast,
 * Drawer, Select) read those tokens, so without this they stay unthemed.
 *
 * Apply it alongside the stylesheet, on the same element or an ancestor —
 * both are needed, and the values here reference variables the stylesheet
 * defines:
 *
 *   import '@matixui/tokens/themes/claymorphic.css';
 *   import { claymorphicTokens } from '@matixui/tokens/themes/claymorphic.theme';
 *
 *   <div data-theme="claymorphic" {...stylex.props(...claymorphicTokens)}>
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

export const claymorphicCharts: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: { default: '#2a78d6', [DARK]: '#3987e5', [HC]: 'CanvasText' },
  series2: { default: '#1baf7a', [DARK]: '#199e70', [HC]: 'LinkText' },
  series3: { default: '#eda100', [DARK]: '#c98500', [HC]: 'Highlight' },
  series4: { default: '#008300', [HC]: 'GrayText' },
  series5: { default: '#4a3aa7', [DARK]: '#9085e9', [HC]: 'CanvasText' },
  series6: { default: '#e34948', [DARK]: '#e66767', [HC]: 'LinkText' },
  series7: { default: '#e87ba4', [DARK]: '#d55181', [HC]: 'Highlight' },
  series8: { default: '#eb6834', [DARK]: '#d95926', [HC]: 'GrayText' },
});

export const claymorphicColors: Theme<typeof colors> = stylex.createTheme(colors, {
  primary: { default: '#c96a4e', [DARK]: '#e88564', [HC]: 'Highlight' },
  onPrimary: { default: '#ffffff', [DARK]: '#1a0e07', [HC]: 'HighlightText' },
  primaryHover: { default: '#d57a5f', [DARK]: '#ee9778', [HC]: 'Highlight' },
  primaryActive: { default: '#b35a40', [DARK]: '#d4724f', [HC]: 'Highlight' },
  bgBase: { default: '#f5ece1', [DARK]: '#2c1d14', [HC]: 'Canvas' },
  bgSubtle: { default: '#ebdfd0', [DARK]: '#22150e', [HC]: 'Canvas' },
  fgBase: { default: '#3a2a1f', [DARK]: '#f7ead9', [HC]: 'CanvasText' },
  fgMuted: { default: '#7a5e4d', [DARK]: '#bda28c', [HC]: 'CanvasText' },
  border: {
    default: 'rgba(120, 70, 45, 0.18)',
    [DARK]: 'rgba(255, 220, 190, 0.08)',
    [HC]: 'CanvasText',
  },
  overlay: {
    default: 'rgba(58, 42, 31, 0.4)',
    [DARK]: 'rgba(0, 0, 0, 0.6)',
    [HC]: 'rgba(0,0,0,0.85)',
  },
});

export const claymorphicRadii: Theme<typeof radii> = stylex.createTheme(radii, {
  xs: '4px',
  sm: '8px',
  md: '14px',
  lg: '18px',
  xl: '22px',
  '2xl': '26px',
});

export const claymorphicShadows: Theme<typeof shadows> = stylex.createTheme(shadows, {
  sm: { default: '0 2px 6px rgba(168, 110, 78, 0.28)', [DARK]: '0 2px 6px rgba(0, 0, 0, 0.5)' },
  md: {
    default: '0 6px 14px rgba(168, 110, 78, 0.32), 0 2px 4px rgba(168, 110, 78, 0.2)',
    [DARK]: '0 6px 14px rgba(0, 0, 0, 0.55), 0 2px 4px rgba(0, 0, 0, 0.4)',
  },
  lg: {
    default: '0 12px 24px rgba(168, 110, 78, 0.38), 0 4px 8px rgba(168, 110, 78, 0.22)',
    [DARK]: '0 12px 24px rgba(0, 0, 0, 0.6), 0 4px 8px rgba(0, 0, 0, 0.45)',
  },
  xl: {
    default: '0 20px 36px rgba(168, 110, 78, 0.42), 0 8px 14px rgba(168, 110, 78, 0.24)',
    [DARK]: '0 20px 36px rgba(0, 0, 0, 0.65), 0 8px 14px rgba(0, 0, 0, 0.45)',
  },
});

export const claymorphicSurface: Theme<typeof surface> = stylex.createTheme(surface, {
  bg: {
    default: 'linear-gradient(180deg, #fbf3e9 0%, #efe2d1 100%)',
    [DARK]: 'linear-gradient(180deg, #3d2a20 0%, #261810 100%)',
    [HC]: 'Canvas',
  },
  bgSubtle: {
    default: 'linear-gradient(180deg, #f4e8d8 0%, #e7d6c0 100%)',
    [DARK]: 'linear-gradient(180deg, #34241b 0%, #1f130c 100%)',
    [HC]: 'Canvas',
  },
  blur: 'none',
  borderColor: {
    default: 'rgba(120, 70, 45, 0.22)',
    [DARK]: 'rgba(255, 220, 190, 0.08)',
    [HC]: 'CanvasText',
  },
  borderWidth: '1.5px',
  shadow: {
    default:
      '0 10px 22px rgba(168, 110, 78, 0.32), 0 3px 6px rgba(168, 110, 78, 0.18), inset 0 2px 3px rgba(255, 255, 255, 0.6), inset 0 -3px 4px rgba(120, 70, 45, 0.18)',
    [DARK]:
      '0 12px 24px rgba(0, 0, 0, 0.55), 0 3px 6px rgba(0, 0, 0, 0.4), inset 0 2px 3px rgba(255, 200, 160, 0.12), inset 0 -3px 4px rgba(0, 0, 0, 0.5)',
  },
  innerGlow: {
    default: 'inset 0 2px 3px rgba(255, 255, 255, 0.6), inset 0 -3px 4px rgba(120, 70, 45, 0.18)',
    [DARK]: 'inset 0 2px 3px rgba(255, 200, 160, 0.12), inset 0 -3px 4px rgba(0, 0, 0, 0.5)',
  },
});

/** Convenience tuple — spread into stylex.props(). */
export const claymorphicTokens: readonly [
  Theme<typeof charts>,
  Theme<typeof colors>,
  Theme<typeof radii>,
  Theme<typeof shadows>,
  Theme<typeof surface>,
] = [
  claymorphicCharts,
  claymorphicColors,
  claymorphicRadii,
  claymorphicShadows,
  claymorphicSurface,
];
