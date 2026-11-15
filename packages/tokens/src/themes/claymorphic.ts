import type { ThemeDefinition } from './types';
import { iconStrokeControl } from './icon-stroke';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';

/**
 * Component hooks. Extracted from the docs app's globals.css so the theme works
 * for a consumer who imports the stylesheet — see ThemeHooks in ./types.
 *
 * The `--clay-*` variables are the theme's internal palette: every hook below
 * references them and nothing hardcodes a literal, so dark mode and presets
 * only have to override the palette. They ship with the hooks because the hooks
 * are meaningless without them.
 *
 * The page's warm backdrop wash stays in the docs app — it's site chrome.
 */
const baseHooks: Record<string, string> = {
  '--clay-surface-top': '#fbf3e9',
  '--clay-surface-bottom': '#efe2d1',
  '--clay-track-top': '#d8c5af',
  '--clay-track-bottom': '#ebdcc6',
  '--clay-thumb-top': '#ffffff',
  '--clay-thumb-bottom': '#e8d8c4',
  '--clay-edge-rgb': '120, 70, 45',
  '--clay-shadow-rgb': '168, 110, 78',
  '--clay-highlight-rgb': '255, 255, 255',
  '--clay-glow-rgb': '255, 240, 220',
  '--clay-border-width': '1.5px',
  '--mtx-btn-image':
    'linear-gradient( 180deg, var(--clay-surface-top) 0%, var(--clay-surface-bottom) 100% )',
  '--mtx-btn-shadow':
    'inset 0 2px 3px rgba(var(--clay-highlight-rgb), 0.55), inset 0 -3px 4px rgba(var(--clay-edge-rgb), 0.18), 0 8px 16px rgba(var(--clay-shadow-rgb), 0.32), 0 2px 4px rgba(var(--clay-shadow-rgb), 0.2)',
  '--mtx-btn-shadow-hover':
    'inset 0 2px 3px rgba(var(--clay-highlight-rgb), 0.65), inset 0 -3px 4px rgba(var(--clay-edge-rgb), 0.22), 0 12px 22px rgba(var(--clay-shadow-rgb), 0.4), 0 3px 6px rgba(var(--clay-shadow-rgb), 0.24)',
  '--mtx-btn-shadow-active':
    'inset 0 1px 2px rgba(var(--clay-highlight-rgb), 0.4), inset 0 -1px 2px rgba(var(--clay-edge-rgb), 0.18), 0 4px 8px rgba(var(--clay-shadow-rgb), 0.3)',
  '--mtx-btn-transform-hover': 'translateY(-1px)',
  '--mtx-btn-transform-active': 'translateY(1px)',
  '--mtx-btn-solid-image':
    'linear-gradient( 180deg, color-mix(in srgb, var(--colors-primary, #c96a4e) 88%, white) 0%, var(--colors-primary, #c96a4e) 100% )',
  '--mtx-btn-solid-shadow':
    'inset 0 2px 3px rgba(var(--clay-highlight-rgb), 0.3), inset 0 -3px 4px rgba(0, 0, 0, 0.18), 0 8px 16px color-mix(in srgb, var(--colors-primary, #c96a4e) 35%, transparent), 0 3px 6px color-mix(in srgb, var(--colors-primary, #c96a4e) 25%, transparent)',
  '--mtx-btn-solid-shadow-hover':
    'inset 0 2px 3px rgba(var(--clay-highlight-rgb), 0.35), inset 0 -3px 4px rgba(0, 0, 0, 0.18), 0 12px 20px color-mix(in srgb, var(--colors-primary, #c96a4e) 40%, transparent), 0 4px 8px color-mix(in srgb, var(--colors-primary, #c96a4e) 28%, transparent)',
  '--mtx-field-image':
    'linear-gradient( 180deg, var(--clay-surface-top) 0%, var(--clay-surface-bottom) 100% )',
  '--mtx-field-border-width': 'var(--clay-border-width)',
  '--mtx-field-border-color': 'rgba(var(--clay-edge-rgb), 0.2)',
  '--mtx-field-shadow':
    'inset 0 2px 3px rgba(var(--clay-highlight-rgb), 0.55), inset 0 -3px 4px rgba(var(--clay-edge-rgb), 0.18), 0 8px 16px rgba(var(--clay-shadow-rgb), 0.32), 0 2px 4px rgba(var(--clay-shadow-rgb), 0.2)',
  '--mtx-switch-image':
    'linear-gradient( 180deg, var(--clay-surface-top) 0%, var(--clay-surface-bottom) 100% )',
  '--mtx-switch-shadow':
    'inset 0 2px 3px rgba(var(--clay-highlight-rgb), 0.55), inset 0 -3px 4px rgba(var(--clay-edge-rgb), 0.18), 0 8px 16px rgba(var(--clay-shadow-rgb), 0.32), 0 2px 4px rgba(var(--clay-shadow-rgb), 0.2)',
  '--mtx-switch-shadow-hover':
    'inset 0 2px 3px rgba(var(--clay-highlight-rgb), 0.65), inset 0 -3px 4px rgba(var(--clay-edge-rgb), 0.22), 0 12px 22px rgba(var(--clay-shadow-rgb), 0.4), 0 3px 6px rgba(var(--clay-shadow-rgb), 0.24)',
  // Checked reuses the solid button's primary ramp so an "on" switch and a
  // primary button read as the same clay. The inset deepens to seat the thumb.
  '--mtx-switch-image-checked':
    'linear-gradient( 180deg, color-mix(in srgb, var(--colors-primary, #c96a4e) 88%, white) 0%, var(--colors-primary, #c96a4e) 100% )',
  '--mtx-switch-shadow-checked':
    'inset 0 2px 4px rgba(0, 0, 0, 0.22), inset 0 -2px 3px rgba(var(--clay-highlight-rgb), 0.22), 0 6px 12px color-mix(in srgb, var(--colors-primary, #c96a4e) 35%, transparent)',
  '--mtx-switch-shadow-checked-hover':
    'inset 0 2px 4px rgba(0, 0, 0, 0.26), inset 0 -2px 3px rgba(var(--clay-highlight-rgb), 0.26), 0 8px 18px color-mix(in srgb, var(--colors-primary, #c96a4e) 42%, transparent)',
  '--mtx-slider-track-image':
    'linear-gradient( 180deg, var(--clay-track-top) 0%, var(--clay-track-bottom) 100% )',
  '--mtx-slider-track-shadow':
    'inset 0 2px 4px rgba(var(--clay-edge-rgb), 0.34), inset 0 -1px 0 rgba(var(--clay-highlight-rgb), 0.4)',
  '--mtx-slider-thumb-image':
    'linear-gradient( 180deg, var(--clay-thumb-top) 0%, var(--clay-thumb-bottom) 100% )',
  '--mtx-slider-thumb-shadow':
    'inset 0 2px 3px rgba(var(--clay-highlight-rgb), 0.7), inset 0 -2px 3px rgba(var(--clay-edge-rgb), 0.2), 0 4px 8px rgba(var(--clay-shadow-rgb), 0.42)',
  '--mtx-progress-image':
    'linear-gradient( 180deg, var(--clay-track-top) 0%, var(--clay-track-bottom) 100% )',
  '--mtx-progress-shadow':
    'inset 0 2px 4px rgba(var(--clay-edge-rgb), 0.34), inset 0 -1px 0 rgba(var(--clay-highlight-rgb), 0.4)',
};

/** Dark mode overrides for the same hooks. */
const darkHooks: Record<string, string> = {
  '--clay-surface-top': '#3d2a20',
  '--clay-surface-bottom': '#261810',
  '--clay-track-top': '#1a0e07',
  '--clay-track-bottom': '#2c1d14',
  '--clay-thumb-top': '#5a3e2c',
  '--clay-thumb-bottom': '#2c1d14',
  '--clay-edge-rgb': '0, 0, 0',
  '--clay-shadow-rgb': '0, 0, 0',
  '--clay-highlight-rgb': '255, 200, 160',
  '--clay-glow-rgb': '255, 200, 160',
};

export const claymorphicTheme: ThemeDefinition = {
  id: 'claymorphic',
  name: 'Claymorphic',
  description: 'Warm sculpted clay — soft drop shadows, inner highlights, dark inner edges',
  tokens: {
    light: {
      // Surface — warm clay slab with outer drop, inner top highlight, inner bottom edge
      'surface.bg': 'linear-gradient(180deg, #fbf3e9 0%, #efe2d1 100%)',
      'surface.bgSubtle': 'linear-gradient(180deg, #f4e8d8 0%, #e7d6c0 100%)',
      'surface.blur': 'none',
      'surface.borderColor': 'rgba(120, 70, 45, 0.22)',
      'surface.borderWidth': '1.5px',
      'surface.shadow':
        '0 10px 22px rgba(168, 110, 78, 0.32), 0 3px 6px rgba(168, 110, 78, 0.18), inset 0 2px 3px rgba(255, 255, 255, 0.6), inset 0 -3px 4px rgba(120, 70, 45, 0.18)',
      'surface.innerGlow':
        'inset 0 2px 3px rgba(255, 255, 255, 0.6), inset 0 -3px 4px rgba(120, 70, 45, 0.18)',
      // Colors — warm terracotta primary on cream
      'colors.primary': '#c96a4e',
      'colors.onPrimary': '#ffffff',
      'colors.primaryHover': '#d57a5f',
      'colors.primaryActive': '#b35a40',
      'colors.bgBase': '#f5ece1',
      'colors.bgSubtle': '#ebdfd0',
      'colors.fgBase': '#3a2a1f',
      'colors.fgMuted': '#7a5e4d',
      'colors.border': 'rgba(120, 70, 45, 0.18)',
      'colors.overlay': 'rgba(58, 42, 31, 0.4)',
      // Shadows — warm tinted to pair with clay
      'shadows.sm': '0 2px 6px rgba(168, 110, 78, 0.28)',
      'shadows.md': '0 6px 14px rgba(168, 110, 78, 0.32), 0 2px 4px rgba(168, 110, 78, 0.2)',
      'shadows.lg': '0 12px 24px rgba(168, 110, 78, 0.38), 0 4px 8px rgba(168, 110, 78, 0.22)',
      'shadows.xl': '0 20px 36px rgba(168, 110, 78, 0.42), 0 8px 14px rgba(168, 110, 78, 0.24)',
      // Radii — chunky and molded
      'radii.xs': '4px',
      'radii.sm': '8px',
      'radii.md': '14px',
      'radii.lg': '18px',
      'radii.xl': '22px',
      'radii.2xl': '26px',
      ...chartPaletteLight,
    },
    dark: {
      'surface.bg': 'linear-gradient(180deg, #3d2a20 0%, #261810 100%)',
      'surface.bgSubtle': 'linear-gradient(180deg, #34241b 0%, #1f130c 100%)',
      'surface.blur': 'none',
      'surface.borderColor': 'rgba(255, 220, 190, 0.08)',
      'surface.borderWidth': '1.5px',
      'surface.shadow':
        '0 12px 24px rgba(0, 0, 0, 0.55), 0 3px 6px rgba(0, 0, 0, 0.4), inset 0 2px 3px rgba(255, 200, 160, 0.12), inset 0 -3px 4px rgba(0, 0, 0, 0.5)',
      'surface.innerGlow':
        'inset 0 2px 3px rgba(255, 200, 160, 0.12), inset 0 -3px 4px rgba(0, 0, 0, 0.5)',
      'colors.primary': '#e88564',
      'colors.onPrimary': '#1a0e07',
      'colors.primaryHover': '#ee9778',
      'colors.primaryActive': '#d4724f',
      'colors.bgBase': '#2c1d14',
      'colors.bgSubtle': '#22150e',
      'colors.fgBase': '#f7ead9',
      'colors.fgMuted': '#bda28c',
      'colors.border': 'rgba(255, 220, 190, 0.08)',
      'colors.overlay': 'rgba(0, 0, 0, 0.6)',
      'shadows.sm': '0 2px 6px rgba(0, 0, 0, 0.5)',
      'shadows.md': '0 6px 14px rgba(0, 0, 0, 0.55), 0 2px 4px rgba(0, 0, 0, 0.4)',
      'shadows.lg': '0 12px 24px rgba(0, 0, 0, 0.6), 0 4px 8px rgba(0, 0, 0, 0.45)',
      'shadows.xl': '0 20px 36px rgba(0, 0, 0, 0.65), 0 8px 14px rgba(0, 0, 0, 0.45)',
      'radii.xs': '4px',
      'radii.sm': '8px',
      'radii.md': '14px',
      'radii.lg': '18px',
      'radii.xl': '22px',
      'radii.2xl': '26px',
      ...chartPaletteDark,
    },
  },
  hooks: { base: baseHooks, dark: darkHooks },
  controls: [
    {
      type: 'color',
      key: 'primary',
      label: 'Primary',
      token: 'colors.primary',
      derive: {
        // Clay softens toward the live surface color on interaction — the
        // oklch equivalent of the old alpha-fade, minus the blend ambiguity.
        'colors.primaryHover': (v) =>
          `color-mix(in oklab, ${v} 88%, var(--colors-bg-base, #f5ece1))`,
        'colors.primaryActive': (v) =>
          `color-mix(in oklab, ${v} 75%, var(--colors-bg-base, #f5ece1))`,
      },
    },
    { type: 'color', key: 'bgBase', label: 'Surface color', token: 'colors.bgBase' },
    {
      type: 'slider',
      key: 'highlight',
      label: 'Inner Highlight',
      min: 0,
      max: 1,
      step: 0.05,
      unit: '',
      defaultValue: 0.6,
      tokens: {
        'surface.innerGlow': (v) =>
          `inset 0 2px 3px rgba(255, 255, 255, ${v}), inset 0 -3px 4px rgba(120, 70, 45, 0.18)`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'slider',
      key: 'depth',
      label: 'Inner Depth',
      min: 0,
      max: 0.4,
      step: 0.02,
      unit: '',
      defaultValue: 0.18,
      tokens: {
        'surface.shadow': (v) =>
          `0 10px 22px rgba(168, 110, 78, 0.32), 0 3px 6px rgba(168, 110, 78, 0.18), inset 0 2px 3px rgba(255, 255, 255, 0.6), inset 0 -3px 4px rgba(120, 70, 45, ${v.toFixed(2)})`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'slider',
      key: 'elevation',
      label: 'Drop Shadow',
      min: 0,
      max: 1.5,
      step: 0.1,
      unit: '',
      defaultValue: 1,
      tokens: {
        'shadows.md': (v) =>
          `0 ${Math.round(6 * v)}px ${Math.round(14 * v)}px rgba(168, 110, 78, ${(0.32 * v).toFixed(2)}), 0 ${Math.round(2 * v)}px ${Math.round(4 * v)}px rgba(168, 110, 78, ${(0.2 * v).toFixed(2)})`,
        'shadows.lg': (v) =>
          `0 ${Math.round(12 * v)}px ${Math.round(24 * v)}px rgba(168, 110, 78, ${(0.38 * v).toFixed(2)}), 0 ${Math.round(4 * v)}px ${Math.round(8 * v)}px rgba(168, 110, 78, ${(0.22 * v).toFixed(2)})`,
      },
      format: (v) => (v === 0 ? 'Flat' : v <= 0.5 ? 'Subtle' : v <= 1 ? 'Soft' : 'Bold'),
    },
    {
      type: 'slider',
      key: 'radius',
      label: 'Border Radius',
      min: 6,
      max: 32,
      step: 1,
      unit: 'px',
      defaultValue: 14,
      tokens: {
        'radii.xs': (v) => `${Math.round(v * 0.28)}px`,
        'radii.sm': (v) => `${Math.round(v * 0.55)}px`,
        'radii.md': (v) => `${v}px`,
        'radii.lg': (v) => `${Math.round(v * 1.3)}px`,
        'radii.xl': (v) => `${Math.round(v * 1.6)}px`,
        'radii.2xl': (v) => `${Math.round(v * 1.9)}px`,
      },
      format: (v) => `${v}px`,
    },
    iconStrokeControl,
  ],
  presets: {
    terracotta: {
      label: 'Terracotta',
      swatch: '#c96a4e',
      light: {
        'colors.primary': '#c96a4e',
        'colors.bgBase': '#f5ece1',
      },
      dark: {
        'colors.primary': '#e88564',
        'colors.bgBase': '#2c1d14',
      },
    },
    sage: {
      label: 'Sage',
      swatch: '#7da17e',
      light: {
        'colors.primary': '#7da17e',
        'colors.bgBase': '#ecf0e6',
      },
      dark: {
        'colors.primary': '#9bc09c',
        'colors.bgBase': '#1e2820',
      },
    },
    sand: {
      label: 'Sand',
      swatch: '#c9a96a',
      light: {
        'colors.primary': '#c9a96a',
        'colors.bgBase': '#f4ecdc',
      },
      dark: {
        'colors.primary': '#dfc488',
        'colors.bgBase': '#2c2418',
      },
    },
    plum: {
      label: 'Plum',
      swatch: '#8b5e7e',
      light: {
        'colors.primary': '#8b5e7e',
        'colors.bgBase': '#efe5ec',
      },
      dark: {
        'colors.primary': '#b07ea1',
        'colors.bgBase': '#2a1c26',
      },
    },
  },
};
