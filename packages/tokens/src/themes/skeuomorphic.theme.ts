/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Source: skeuomorphic.ts
 * Regenerate: bun run gen:theme-css
 *
 * StyleX token overrides for the Skeuomorphic theme — the half of the theme
 * that static CSS cannot express, because `defineVars` names are hashed at
 * compile time. Surface components (Card, Dialog, Popover, Menu, Toast,
 * Drawer, Select) read those tokens, so without this they stay unthemed.
 *
 * Apply it alongside the stylesheet, on the same element or an ancestor —
 * both are needed, and the values here reference variables the stylesheet
 * defines:
 *
 *   import '@matixui/tokens/themes/skeuomorphic.css';
 *   import { skeuomorphicTokens } from '@matixui/tokens/themes/skeuomorphic.theme';
 *
 *   <div data-theme="skeuomorphic" {...stylex.props(...skeuomorphicTokens)}>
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

export const skeuomorphicCharts: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: { default: '#2a78d6', [DARK]: '#3987e5', [HC]: 'CanvasText' },
  series2: { default: '#1baf7a', [DARK]: '#199e70', [HC]: 'LinkText' },
  series3: { default: '#eda100', [DARK]: '#c98500', [HC]: 'Highlight' },
  series4: { default: '#008300', [HC]: 'GrayText' },
  series5: { default: '#4a3aa7', [DARK]: '#9085e9', [HC]: 'CanvasText' },
  series6: { default: '#e34948', [DARK]: '#e66767', [HC]: 'LinkText' },
  series7: { default: '#e87ba4', [DARK]: '#d55181', [HC]: 'Highlight' },
  series8: { default: '#eb6834', [DARK]: '#d95926', [HC]: 'GrayText' },
});

export const skeuomorphicColors: Theme<typeof colors> = stylex.createTheme(colors, {
  bgSubtle: {
    default: 'color-mix(in oklab, var(--mtx-skeu-ink) 8%, var(--mtx-skeu-surface))',
    [HC]: 'Canvas',
  },
  border: {
    default: 'color-mix(in srgb, var(--mtx-skeu-ink) 32%, transparent)',
    [HC]: 'CanvasText',
  },
  primary: { default: '#5a67d8', [DARK]: '#818cf8', [HC]: 'Highlight' },
  onPrimary: { default: '#ffffff', [DARK]: '#1a1c24', [HC]: 'HighlightText' },
  primaryHover: {
    default: 'color-mix(in oklab, #5a67d8 88%, var(--mtx-skeu-shift))',
    [DARK]: 'color-mix(in oklab, #818cf8 88%, var(--mtx-skeu-shift))',
    [HC]: 'Highlight',
  },
  primaryActive: {
    default: 'color-mix(in oklab, #5a67d8 76%, var(--mtx-skeu-shift))',
    [DARK]: 'color-mix(in oklab, #818cf8 76%, var(--mtx-skeu-shift))',
    [HC]: 'Highlight',
  },
  bgBase: { default: '#e6e9f0', [DARK]: '#272a3c', [HC]: 'Canvas' },
  fgBase: { default: '#2d3142', [DARK]: '#eef0f7', [HC]: 'CanvasText' },
  fgMuted: { default: '#6c7293', [DARK]: '#9ca3b8', [HC]: 'CanvasText' },
  overlay: {
    default: 'color-mix(in srgb, #2d3142 35%, transparent)',
    [DARK]: 'color-mix(in srgb, #000000 55%, transparent)',
    [HC]: 'rgba(0,0,0,0.85)',
  },
});

export const skeuomorphicRadii: Theme<typeof radii> = stylex.createTheme(radii, {
  xs: '2px',
  sm: '4px',
  md: '8px',
  lg: '10px',
  xl: '13px',
  '2xl': '16px',
});

export const skeuomorphicShadows: Theme<typeof shadows> = stylex.createTheme(shadows, {
  sm: '0 calc(2px * var(--mtx-skeu-elevation)) calc(6px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 35%, transparent)',
  md: '0 calc(6px * var(--mtx-skeu-elevation)) calc(16px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 40%, transparent), 0 calc(2px * var(--mtx-skeu-elevation)) calc(4px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 25%, transparent)',
  lg: '0 calc(12px * var(--mtx-skeu-elevation)) calc(28px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 45%, transparent), 0 calc(4px * var(--mtx-skeu-elevation)) calc(8px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 30%, transparent)',
  xl: '0 calc(20px * var(--mtx-skeu-elevation)) calc(40px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 50%, transparent), 0 calc(8px * var(--mtx-skeu-elevation)) calc(16px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 30%, transparent)',
});

export const skeuomorphicSurface: Theme<typeof surface> = stylex.createTheme(surface, {
  bg: {
    default: 'linear-gradient(180deg, var(--mtx-skeu-hi) 0%, var(--mtx-skeu-lo) 100%)',
    [HC]: 'Canvas',
  },
  bgSubtle: {
    default: 'linear-gradient(180deg, var(--mtx-skeu-lo) 0%, var(--mtx-skeu-well-hi) 100%)',
    [HC]: 'Canvas',
  },
  blur: 'none',
  borderColor: { default: 'var(--mtx-skeu-edge)', [HC]: 'CanvasText' },
  borderWidth: '1px',
  shadow:
    'inset 0 1px 0 var(--mtx-skeu-glow), inset 0 -1px 0 color-mix(in srgb, var(--mtx-skeu-ink) 30%, transparent), 0 calc(8px * var(--mtx-skeu-elevation)) calc(16px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 45%, transparent), 0 calc(2px * var(--mtx-skeu-elevation)) calc(4px * var(--mtx-skeu-elevation)) color-mix(in srgb, var(--mtx-skeu-ink) 25%, transparent)',
  innerGlow:
    'inset 0 1px 0 var(--mtx-skeu-glow), inset 0 -1px 0 color-mix(in srgb, var(--mtx-skeu-ink) 30%, transparent)',
});

/** Convenience tuple — spread into stylex.props(). */
export const skeuomorphicTokens: readonly [
  Theme<typeof charts>,
  Theme<typeof colors>,
  Theme<typeof radii>,
  Theme<typeof shadows>,
  Theme<typeof surface>,
] = [
  skeuomorphicCharts,
  skeuomorphicColors,
  skeuomorphicRadii,
  skeuomorphicShadows,
  skeuomorphicSurface,
];
