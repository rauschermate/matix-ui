/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: liquid-glass.ts
 * Regenerate: bun run gen:theme-css
 *
 * StyleX token overrides for the Liquid Glass theme — the half of the theme
 * that static CSS cannot express, because `defineVars` names are hashed at
 * compile time. Surface components (Card, Dialog, Popover, Menu, Toast,
 * Drawer, Select) read those tokens, so without this they stay unthemed.
 *
 * Apply it alongside the stylesheet, on the same element or an ancestor —
 * both are needed, and the values here reference variables the stylesheet
 * defines:
 *
 *   import '@matixui/tokens/themes/liquid-glass.css';
 *   import { liquidGlassTokens } from '@matixui/tokens/themes/liquid-glass.theme';
 *
 *   <div data-theme="liquid-glass" {...stylex.props(...liquidGlassTokens)}>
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
const LESS_TRANSPARENCY =
  '@media (prefers-reduced-transparency: reduce) and (not (prefers-contrast: more)) and (forced-colors: none)';
const MORE_CONTRAST = '@media (prefers-contrast: more) and (forced-colors: none)';

export const liquidGlassCharts: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: { default: '#2a78d6', [DARK]: '#3987e5', [HC]: 'CanvasText' },
  series2: { default: '#1baf7a', [DARK]: '#199e70', [HC]: 'LinkText' },
  series3: { default: '#eda100', [DARK]: '#c98500', [HC]: 'Highlight' },
  series4: { default: '#008300', [HC]: 'GrayText' },
  series5: { default: '#4a3aa7', [DARK]: '#9085e9', [HC]: 'CanvasText' },
  series6: { default: '#e34948', [DARK]: '#e66767', [HC]: 'LinkText' },
  series7: { default: '#e87ba4', [DARK]: '#d55181', [HC]: 'Highlight' },
  series8: { default: '#eb6834', [DARK]: '#d95926', [HC]: 'GrayText' },
});

export const liquidGlassColors: Theme<typeof colors> = stylex.createTheme(colors, {
  primary: {
    default: '#0077fa',
    [DARK]: '#007bff',
    [HC]: 'Highlight',
    [MORE_CONTRAST]: { default: '#0060cc', [DARK]: '#006ce6' },
  },
  onPrimary: { default: '#ffffff', [HC]: 'HighlightText', [MORE_CONTRAST]: '#ffffff' },
  primaryHover: {
    default: '#0a7fff',
    [DARK]: '#1f8cff',
    [HC]: 'Highlight',
    [MORE_CONTRAST]: { default: '#0056b8', [DARK]: '#0062d6' },
  },
  primaryActive: {
    default: '#006ae0',
    [DARK]: '#0a6fe0',
    [HC]: 'Highlight',
    [MORE_CONTRAST]: { default: '#004ca3', [DARK]: '#0058c0' },
  },
  bgBase: { default: '#f5f5f7', [DARK]: '#1c1c1e', [HC]: 'Canvas' },
  bgSubtle: { default: '#ebebed', [DARK]: '#2c2c2e', [HC]: 'Canvas' },
  fgBase: { default: '#1d1d1f', [DARK]: '#f5f5f7', [HC]: 'CanvasText' },
  fgMuted: {
    default: '#5c5c61',
    [DARK]: '#aaaaaf',
    [HC]: 'CanvasText',
    [MORE_CONTRAST]: { default: '#3f3f44', [DARK]: '#d1d1d6' },
  },
  border: {
    default: 'rgba(0, 0, 0, 0.08)',
    [DARK]: 'rgba(255, 255, 255, 0.08)',
    [HC]: 'CanvasText',
    [MORE_CONTRAST]: { default: 'rgba(0, 0, 0, 0.6)', [DARK]: 'rgba(255, 255, 255, 0.6)' },
  },
  overlay: {
    default: 'rgba(0, 0, 0, 0.2)',
    [DARK]: 'rgba(0, 0, 0, 0.4)',
    [HC]: 'rgba(0,0,0,0.85)',
  },
});

export const liquidGlassRadii: Theme<typeof radii> = stylex.createTheme(radii, {
  md: '8px',
  lg: '16px',
  xl: '20px',
  '2xl': '24px',
});

export const liquidGlassShadows: Theme<typeof shadows> = stylex.createTheme(shadows, {
  sm: {
    default: '0 2px 16px rgba(0, 0, 0, 0.04)',
    [DARK]: '0 2px 16px rgba(0, 0, 0, 0.2)',
    [MORE_CONTRAST]: {
      default: '0 0 0 1px rgba(0, 0, 0, 0.6)',
      [DARK]: '0 0 0 1px rgba(255, 255, 255, 0.6)',
    },
  },
  md: { default: '0 4px 24px rgba(0, 0, 0, 0.06)', [DARK]: '0 4px 24px rgba(0, 0, 0, 0.25)' },
  lg: { default: '0 8px 32px rgba(0, 0, 0, 0.06)', [DARK]: '0 8px 32px rgba(0, 0, 0, 0.3)' },
  xl: { default: '0 16px 48px rgba(0, 0, 0, 0.06)', [DARK]: '0 16px 48px rgba(0, 0, 0, 0.3)' },
});

export const liquidGlassSurface: Theme<typeof surface> = stylex.createTheme(surface, {
  bg: {
    default: 'rgba(252, 252, 252, 0.86)',
    [DARK]: 'rgba(30, 30, 32, 0.86)',
    [HC]: 'Canvas',
    [LESS_TRANSPARENCY]: { default: '#fcfcfc', [DARK]: '#1e1e20' },
    [MORE_CONTRAST]: { default: '#fcfcfc', [DARK]: '#1e1e20' },
  },
  bgSubtle: {
    default: 'rgba(240, 240, 242, 0.86)',
    [DARK]: 'rgba(44, 44, 46, 0.86)',
    [HC]: 'Canvas',
    [LESS_TRANSPARENCY]: { default: '#f0f0f2', [DARK]: '#2c2c2e' },
    [MORE_CONTRAST]: { default: '#f0f0f2', [DARK]: '#2c2c2e' },
  },
  blur: {
    default: 'blur(10px) saturate(1.25)',
    [DARK]: 'blur(14px) saturate(1.25)',
    [LESS_TRANSPARENCY]: { default: 'none', [DARK]: 'none' },
    [MORE_CONTRAST]: { default: 'none', [DARK]: 'none' },
  },
  borderColor: {
    default: 'rgba(0, 0, 0, 0.07)',
    [DARK]: 'rgba(255, 255, 255, 0.12)',
    [HC]: 'CanvasText',
    [MORE_CONTRAST]: { default: 'rgba(0, 0, 0, 0.6)', [DARK]: 'rgba(255, 255, 255, 0.6)' },
  },
  borderWidth: '1px',
  shadow: {
    default: '0 1px 2px rgba(0, 0, 0, 0.05), 0 8px 24px rgba(0, 0, 0, 0.06)',
    [DARK]: '0 1px 2px rgba(0, 0, 0, 0.3), 0 8px 24px rgba(0, 0, 0, 0.25)',
  },
  innerGlow: {
    default: 'inset 0 1px 0 rgba(255, 255, 255, 0.55)',
    [DARK]: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
  },
});

/** Convenience tuple — spread into stylex.props(). */
export const liquidGlassTokens: readonly [
  Theme<typeof charts>,
  Theme<typeof colors>,
  Theme<typeof radii>,
  Theme<typeof shadows>,
  Theme<typeof surface>,
] = [
  liquidGlassCharts,
  liquidGlassColors,
  liquidGlassRadii,
  liquidGlassShadows,
  liquidGlassSurface,
];
