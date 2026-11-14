import type { ThemeDefinition } from './types';
import { iconStrokeControl } from './icon-stroke';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';

/**
 * Component hooks. Extracted from the docs app's globals.css so the theme works
 * for a consumer who imports the stylesheet — see ThemeHooks in ./types.
 *
 * Glass is edge-light only: a bright 1px top highlight plus a faint all-round
 * hairline, with the sheen pooled at 45° top-left rather than washed evenly
 * across the top. No dark insets anywhere — a dark edge reads as a bevel, which
 * is the one thing glass must not look like.
 *
 * Page-level hooks (`--mtx-page-image`, `--mtx-heading-text-shadow`,
 * `--mtx-chrome-*`) stay in the docs app: they style site
 * chrome, not library components.
 */
const baseHooks: Record<string, string> = {
  '--mtx-btn-image':
    'radial-gradient(140% 100% at 18% -20%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 55%), linear-gradient( 180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 45%, rgba(255, 255, 255, 0) 100% )',
  '--mtx-btn-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 2px 14px rgba(0, 0, 0, 0.08)',
  '--mtx-btn-shadow-hover':
    'inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 4px 20px rgba(0, 0, 0, 0.12)',
  '--mtx-btn-transform-active': 'translateY(0.5px) scale(0.985)',
  '--mtx-btn-backdrop-filter': 'blur(8px) saturate(1.2)',
  '--mtx-btn-backdrop-filter-hover': 'blur(10px) saturate(1.3)',
  '--mtx-field-image':
    'radial-gradient(140% 100% at 18% -20%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 55%), linear-gradient( 180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 45%, rgba(255, 255, 255, 0) 100% )',
  '--mtx-field-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 2px 14px rgba(0, 0, 0, 0.08)',
  '--mtx-field-backdrop-filter': 'blur(8px) saturate(1.2)',
  '--mtx-switch-image':
    'radial-gradient(140% 100% at 18% -20%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 55%), linear-gradient( 180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 45%, rgba(255, 255, 255, 0) 100% )',
  '--mtx-switch-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 2px 14px rgba(0, 0, 0, 0.08)',
  '--mtx-switch-shadow-hover':
    'inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 4px 20px rgba(0, 0, 0, 0.12)',
  '--mtx-switch-backdrop-filter': 'blur(8px) saturate(1.2)',
  '--mtx-switch-backdrop-filter-hover': 'blur(10px) saturate(1.3)',
  '--mtx-slider-track-image':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.06) )',
  '--mtx-slider-track-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.1)',
  '--mtx-slider-thumb-image':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.1) )',
  '--mtx-slider-thumb-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 2px 8px rgba(0, 0, 0, 0.15)',
  '--mtx-progress-shadow': 'inset 0 1px 0 rgba(255, 255, 255, 0.4)',
  '--mtx-progress-backdrop-filter': 'blur(6px) saturate(1.2)',
  // Pill tabs are two sheets of glass: a dim trough with the selected lens
  // riding on top of it. The trough stays duller than any other glass surface
  // on purpose — it has to read as BEHIND the lens, and matching the button's
  // sheen would flatten the two into one plane.
  '--mtx-tabs-pill-list-backdrop': 'blur(10px) saturate(1.25)',
  '--mtx-tabs-pill-list-image':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.03) 100% )',
  '--mtx-tabs-pill-list-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.3), inset 0 0 0 1px rgba(255, 255, 255, 0.1)',
  '--mtx-tabs-pill-image':
    'radial-gradient(140% 100% at 18% -20%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 55%), linear-gradient( 180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 45%, rgba(255, 255, 255, 0) 100% )',
  '--mtx-tabs-pill-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.6), inset 0 0 0 1px rgba(255, 255, 255, 0.14), 0 2px 10px rgba(0, 0, 0, 0.1)',
  '--mtx-btn-outline-image':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.04) 100% )',
  '--mtx-btn-outline-image-hover':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.04) 100% )',
  '--mtx-btn-outline-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 1px 4px rgba(0, 0, 0, 0.06)',
  '--mtx-btn-outline-shadow-hover':
    'inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 1px 4px rgba(0, 0, 0, 0.06)',
  '--mtx-btn-outline-color': '#0b0d10',
  '--mtx-btn-outline-border': 'rgba(255, 255, 255, 0.55)',
  '--mtx-btn-ghost-image': 'none',
  '--mtx-btn-ghost-image-hover':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.32) 0%, rgba(255, 255, 255, 0.12) 100% )',
  '--mtx-btn-ghost-shadow': 'none',
  '--mtx-btn-ghost-shadow-hover': 'inset 0 1px 0 rgba(255, 255, 255, 0.45)',
  '--mtx-btn-ghost-backdrop': 'none',
  '--mtx-btn-ghost-backdrop-hover': 'blur(8px) saturate(1.2)',
  '--mtx-btn-ghost-color': '#0b0d10',
  '--mtx-btn-soft-image':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0.12) 100% )',
  '--mtx-btn-soft-image-hover':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0.12) 100% )',
  '--mtx-btn-soft-shadow': 'inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 1px 3px rgba(0, 0, 0, 0.05)',
  '--mtx-btn-soft-shadow-hover':
    'inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 1px 3px rgba(0, 0, 0, 0.05)',
  '--mtx-btn-soft-color': '#0b0d10',
  '--mtx-btn-soft-border-width': '1px',
  '--mtx-btn-soft-border': 'rgba(255, 255, 255, 0.35)',
  '--mtx-btn-link-image': 'none',
  '--mtx-btn-link-shadow': 'none',
  '--mtx-btn-link-backdrop': 'none',
  '--mtx-btn-link-color': '#0b0d10',
  '--mtx-btn-link-decoration': 'underline',
  '--mtx-btn-link-decoration-hover': 'underline',
  '--mtx-btn-link-decoration-color': 'rgba(11, 13, 16, 0.35)',
  '--mtx-btn-link-decoration-color-hover': 'rgba(11, 13, 16, 0.85)',
  '--mtx-btn-link-underline-offset': '3px',
};

/** Dark mode overrides for the same hooks. */
const darkHooks: Record<string, string> = {
  '--mtx-btn-image':
    'radial-gradient( 140% 100% at 18% -20%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 55% ), linear-gradient( 180deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(255, 255, 255, 0) 100% )',
  '--mtx-btn-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.25), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 2px 18px rgba(0, 0, 0, 0.35)',
  '--mtx-btn-shadow-hover':
    'inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 4px 24px rgba(0, 0, 0, 0.45)',
  '--mtx-btn-backdrop-filter': 'blur(12px) saturate(1.2)',
  '--mtx-btn-backdrop-filter-hover': 'blur(14px) saturate(1.3)',
  '--mtx-field-image':
    'radial-gradient( 140% 100% at 18% -20%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 55% ), linear-gradient( 180deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(255, 255, 255, 0) 100% )',
  '--mtx-field-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.25), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 2px 18px rgba(0, 0, 0, 0.35)',
  '--mtx-field-backdrop-filter': 'blur(12px) saturate(1.2)',
  '--mtx-switch-image':
    'radial-gradient( 140% 100% at 18% -20%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 55% ), linear-gradient( 180deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(255, 255, 255, 0) 100% )',
  '--mtx-switch-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.25), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 2px 18px rgba(0, 0, 0, 0.35)',
  '--mtx-switch-shadow-hover':
    'inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 4px 24px rgba(0, 0, 0, 0.45)',
  '--mtx-switch-backdrop-filter': 'blur(12px) saturate(1.2)',
  '--mtx-switch-backdrop-filter-hover': 'blur(14px) saturate(1.3)',
  '--mtx-tabs-pill-list-backdrop': 'blur(14px) saturate(1.25)',
  '--mtx-tabs-pill-list-image':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.015) 100% )',
  '--mtx-tabs-pill-list-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 0 0 1px rgba(255, 255, 255, 0.07)',
  '--mtx-tabs-pill-image':
    'radial-gradient( 140% 100% at 18% -20%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 55% ), linear-gradient( 180deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(255, 255, 255, 0) 100% )',
  '--mtx-tabs-pill-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.28), inset 0 0 0 1px rgba(255, 255, 255, 0.1), 0 2px 14px rgba(0, 0, 0, 0.35)',
  '--mtx-btn-outline-image':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.02) 100% )',
  '--mtx-btn-outline-image-hover':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.02) 100% )',
  '--mtx-btn-outline-shadow':
    'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 1px 4px rgba(0, 0, 0, 0.3)',
  '--mtx-btn-outline-shadow-hover':
    'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 1px 4px rgba(0, 0, 0, 0.3)',
  '--mtx-btn-outline-color': '#f5f7fa',
  '--mtx-btn-outline-border': 'rgba(255, 255, 255, 0.22)',
  '--mtx-btn-ghost-image-hover':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.02) 100% )',
  '--mtx-btn-ghost-shadow-hover': 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
  '--mtx-btn-ghost-color': '#f5f7fa',
  '--mtx-btn-soft-image':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.04) 100% )',
  '--mtx-btn-soft-image-hover':
    'linear-gradient( 180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.04) 100% )',
  '--mtx-btn-soft-border': 'rgba(255, 255, 255, 0.14)',
  '--mtx-btn-soft-color': '#f5f7fa',
  '--mtx-btn-link-color': '#f5f7fa',
  '--mtx-btn-link-decoration-color': 'rgba(245, 247, 250, 0.35)',
  '--mtx-btn-link-decoration-color-hover': 'rgba(245, 247, 250, 0.9)',
};

export const liquidGlassTheme: ThemeDefinition = {
  id: 'liquid-glass',
  name: 'Liquid Glass',
  description: 'Frosted glass surfaces with backdrop blur and soft glowing borders',
  tokens: {
    light: {
      // Surface — thin frosted glass. Restrained blur/saturation so the
      // backdrop stays legible through surfaces; edge light is bright-only
      // (a dark inset reads as a bevel, not glass).
      'surface.bg': 'rgba(255, 255, 255, 0.45)',
      'surface.bgSubtle': 'rgba(255, 255, 255, 0.3)',
      'surface.blur': 'blur(10px) saturate(1.25)',
      'surface.borderColor': 'rgba(255, 255, 255, 0.5)',
      'surface.borderWidth': '1px',
      'surface.shadow': '0 10px 40px rgba(0, 0, 0, 0.1)',
      'surface.innerGlow':
        'inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.12)',
      // Colors — slightly tinted for glass feel
      'colors.primary': '#0071e3',
      'colors.onPrimary': '#ffffff',
      'colors.primaryHover': '#0077ed',
      'colors.primaryActive': '#006edb',
      'colors.bgBase': '#f5f5f7',
      'colors.bgSubtle': '#ebebed',
      'colors.fgBase': '#1d1d1f',
      'colors.fgMuted': '#6e6e73',
      'colors.border': 'rgba(0, 0, 0, 0.08)',
      'colors.overlay': 'rgba(0, 0, 0, 0.2)',
      // Shadows — softer and more diffuse
      'shadows.sm': '0 2px 16px rgba(0, 0, 0, 0.04)',
      'shadows.md': '0 4px 24px rgba(0, 0, 0, 0.06)',
      'shadows.lg': '0 8px 32px rgba(0, 0, 0, 0.06)',
      'shadows.xl': '0 16px 48px rgba(0, 0, 0, 0.06)',
      // Radii — rounder for glass aesthetic
      'radii.lg': '16px',
      'radii.xl': '20px',
      'radii.2xl': '24px',
      ...chartPaletteLight,
    },
    dark: {
      // Surface — dark thin glass (same bright-only edge, lower alphas)
      'surface.bg': 'rgba(28, 28, 30, 0.52)',
      'surface.bgSubtle': 'rgba(44, 44, 46, 0.4)',
      'surface.blur': 'blur(14px) saturate(1.25)',
      'surface.borderColor': 'rgba(255, 255, 255, 0.12)',
      'surface.borderWidth': '1px',
      'surface.shadow': '0 10px 40px rgba(0, 0, 0, 0.35)',
      'surface.innerGlow':
        'inset 0 1px 0 rgba(255, 255, 255, 0.25), inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
      // Colors — Apple dark palette
      'colors.primary': '#0a84ff',
      'colors.onPrimary': '#ffffff',
      'colors.primaryHover': '#409cff',
      'colors.primaryActive': '#64b5f6',
      'colors.bgBase': '#1c1c1e',
      'colors.bgSubtle': '#2c2c2e',
      'colors.fgBase': '#f5f5f7',
      'colors.fgMuted': '#98989d',
      'colors.border': 'rgba(255, 255, 255, 0.08)',
      'colors.overlay': 'rgba(0, 0, 0, 0.4)',
      // Shadows — deeper for dark glass
      'shadows.sm': '0 2px 16px rgba(0, 0, 0, 0.2)',
      'shadows.md': '0 4px 24px rgba(0, 0, 0, 0.25)',
      'shadows.lg': '0 8px 32px rgba(0, 0, 0, 0.3)',
      'shadows.xl': '0 16px 48px rgba(0, 0, 0, 0.3)',
      // Radii
      'radii.lg': '16px',
      'radii.xl': '20px',
      'radii.2xl': '24px',
      ...chartPaletteDark,
    },
  },
  hooks: { base: baseHooks, dark: darkHooks },
  controls: [
    {
      type: 'slider',
      key: 'blur',
      label: 'Blur Intensity',
      min: 4,
      max: 24,
      step: 2,
      unit: 'px',
      defaultValue: 10,
      tokens: {
        'surface.blur': (v) => `blur(${v}px) saturate(1.25)`,
      },
      format: (v) => `${v}px`,
    },
    {
      type: 'slider',
      key: 'opacity',
      label: 'Surface Opacity',
      min: 0.2,
      max: 0.85,
      step: 0.05,
      unit: '',
      defaultValue: 0.45,
      tokens: {
        'surface.bg': (v) => `rgba(255, 255, 255, ${v})`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'slider',
      key: 'borderGlow',
      label: 'Border Glow',
      min: 0,
      max: 1,
      step: 0.05,
      unit: '',
      defaultValue: 0.5,
      tokens: {
        'surface.borderColor': (v) => `rgba(255, 255, 255, ${v})`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'color',
      key: 'tint',
      label: 'Glass Tint',
      token: 'colors.primary',
      derive: {
        // Same 15% translucency as the old rgba fade, expressed as a mix.
        'colors.primaryHover': (v) => `color-mix(in oklab, ${v} 85%, transparent)`,
      },
    },
    {
      type: 'slider',
      key: 'radius',
      label: 'Border Radius',
      min: 8,
      max: 28,
      step: 1,
      unit: 'px',
      defaultValue: 16,
      tokens: {
        'radii.xs': (v) => `${Math.round(v * 0.25)}px`,
        'radii.sm': (v) => `${Math.round(v * 0.5)}px`,
        'radii.md': (v) => `${Math.round(v * 0.67)}px`,
        'radii.lg': (v) => `${v}px`,
        'radii.xl': (v) => `${Math.round(v * 1.25)}px`,
        'radii.2xl': (v) => `${Math.round(v * 1.5)}px`,
      },
      format: (v) => `${v}px`,
    },
    iconStrokeControl,
  ],
  presets: {
    zinc: {
      label: 'Zinc',
      swatch: '#52525b',
      light: {
        'colors.primary': '#3f3f46',
        'colors.bgBase': '#f4f4f5',
        'surface.bg': 'rgba(250, 250, 250, 0.45)',
        'surface.borderColor': 'rgba(63, 63, 70, 0.15)',
      },
      dark: {
        'colors.primary': '#e4e4e7',
        'colors.bgBase': '#18181b',
        'surface.bg': 'rgba(39, 39, 42, 0.52)',
        'surface.borderColor': 'rgba(228, 228, 231, 0.1)',
      },
    },
    frost: {
      label: 'Frost',
      swatch: '#0071e3',
      light: {
        'colors.primary': '#0071e3',
        'colors.bgBase': '#f5f5f7',
        'surface.bg': 'rgba(255, 255, 255, 0.45)',
      },
      dark: {
        'colors.primary': '#0a84ff',
        'colors.bgBase': '#1c1c1e',
        'surface.bg': 'rgba(28, 28, 30, 0.55)',
      },
    },
    sapphire: {
      label: 'Sapphire',
      swatch: '#5856d6',
      light: {
        'colors.primary': '#5856d6',
        'colors.bgBase': '#f0f0ff',
        'surface.bg': 'rgba(240, 240, 255, 0.42)',
        'surface.borderColor': 'rgba(88, 86, 214, 0.15)',
      },
      dark: {
        'colors.primary': '#7d7aff',
        'colors.bgBase': '#1c1c2e',
        'surface.bg': 'rgba(28, 28, 46, 0.52)',
        'surface.borderColor': 'rgba(125, 122, 255, 0.12)',
      },
    },
    rose: {
      label: 'Rose',
      swatch: '#ff375f',
      light: {
        'colors.primary': '#ff375f',
        'colors.bgBase': '#fff5f5',
        'surface.bg': 'rgba(255, 245, 245, 0.42)',
        'surface.borderColor': 'rgba(255, 55, 95, 0.12)',
      },
      dark: {
        'colors.primary': '#ff6482',
        'colors.bgBase': '#2c1c1e',
        'surface.bg': 'rgba(44, 28, 30, 0.52)',
        'surface.borderColor': 'rgba(255, 100, 130, 0.1)',
      },
    },
  },
};
