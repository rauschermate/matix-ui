import type { ThemeDefinition } from './types';
import { iconStrokeControl } from './icon-stroke';
import { SLIDER_LENS } from './liquid-glass-lens';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';

/**
 * Component hooks for the Liquid Glass theme — see ThemeHooks in ./types.
 *
 * The values match the controls of macOS, measured from 2x screenshots. The
 * bevel has three parts, and each one is a box-shadow layer:
 *
 *   rim    a light on the top AND bottom edges. A vertical inset offset is
 *          thickest where the edge is flat and fades to nothing at the ends of
 *          a capsule, so the light follows the curve.
 *   edge   a hairline outside the control. `sides()` adds a horizontal offset,
 *          which is the opposite case: it shows at the ends of the capsule and
 *          fades along the flat edges.
 *   drop   a faint shadow below. The edge separates the control from the page,
 *          not the shadow.
 *
 * All edges are half a pixel, which is one device pixel at 2x.
 *
 * `--mtx-glass-tint` repeats `colors.primary`, because a static stylesheet
 * cannot read a hashed StyleX name. A theme that changes the primary color must
 * also set the tint, or the rim of a solid button keeps the blue.
 *
 * Page-level hooks (`--mtx-page-image`, `--mtx-heading-text-shadow`,
 * `--mtx-chrome-*`) stay in the docs app: they style site
 * chrome, not library components.
 */

const PRIMARY = { light: '#0077fa', dark: '#007bff' };

const black = (alpha: number) => `rgba(0, 0, 0, ${alpha})`;
const white = (alpha: number) => `rgba(255, 255, 255, ${alpha})`;

/** The tint with more light in it. Channels clip at 255, so blue shifts toward cyan. */
const lit = (percent: number) =>
  `color-mix(in srgb, rgb(from var(--mtx-glass-tint) calc(r * 1.5 + 10) calc(g * 1.5 + 10) calc(b * 1.5 + 10)) ${percent}%, transparent)`;

const layers = (...parts: string[]) => parts.join(', ');
const rim = (color: string, size: number) =>
  `inset 0 ${size}px 0 ${color}, inset 0 -${size}px 0 ${color}`;
const sides = (color: string) => `0.5px 0 0 ${color}, -0.5px 0 0 ${color}`;
const edge = (color: string) => `0 0 0 0.5px ${color}`;

/** A fill that is brighter in the last few pixels before the top and bottom edges. */
const body = (rimColor: string, fill: string, size: number) =>
  `linear-gradient(180deg, ${rimColor} 0%, ${fill} ${size}px, ${fill} calc(100% - ${size}px), ${rimColor} 100%)`;

const LIGHT_DROP = `0 4px 8px ${black(0.025)}`;

const lightBezel = layers(edge(black(0.055)), sides(black(0.16)), rim('#ffffff', 1), LIGHT_DROP);
const darkBezel = layers(sides(black(0.75)), rim(white(0.13), 1));

const lightSolid = layers(
  edge('var(--mtx-glass-tint)'),
  rim(lit(85), 0.5),
  rim(lit(40), 1),
  LIGHT_DROP,
);
const darkSolid = layers(sides(black(0.75)), rim(lit(45), 1));

const lightField = `0 1px 2px ${black(0.04)}`;
const darkField = `0 1px 2px ${black(0.2)}`;

const baseHooks: Record<string, string> = {
  '--mtx-glass-tint': PRIMARY.light,
  // The Customize sliders mix these two, so one slider works in both appearances.
  '--mtx-glass-sheet': '#fcfcfc',
  '--mtx-glass-edge': '#000000',
  '--mtx-btn-radius': '9999px',
  '--mtx-btn-image': body(white(0.12), white(0.04), 7),
  '--mtx-btn-shadow': layers(
    edge(black(0.2)),
    rim(white(0.16), 0.5),
    rim(white(0.12), 1),
    LIGHT_DROP,
  ),
  '--mtx-btn-transform-active': 'scale(0.985)',
  '--mtx-btn-backdrop-filter': 'blur(10px) saturate(1.25)',
  '--mtx-btn-solid-image': body(lit(32), lit(19), 7),
  '--mtx-btn-solid-shadow': lightSolid,
  '--mtx-field-bg': 'rgba(252, 252, 252, 0.86)',
  '--mtx-field-shadow': lightField,
  '--mtx-field-backdrop-filter': 'blur(10px) saturate(1.25)',
  '--mtx-switch-shadow': `inset 0 0 0 0.5px ${black(0.06)}`,
  '--mtx-switch-thumb-bg': '#ffffff',
  '--mtx-slider-track-bg': black(0.085),
  '--mtx-slider-track-size': '6px',
  '--mtx-slider-thumb-bg': '#ffffff',
  '--mtx-slider-thumb-border-width': '0',
  '--mtx-slider-thumb-width': '20px',
  '--mtx-slider-thumb-height': '16px',
  '--mtx-slider-thumb-shadow': `0 0.5px 6px ${black(0.14)}`,
  // While the user drags it, the thumb becomes a clear lens over the track.
  '--mtx-slider-thumb-width-active': '27px',
  '--mtx-slider-thumb-height-active': '22px',
  '--mtx-slider-thumb-bg-active': white(0.06),
  // Only Chromium refracts a backdrop. Safari and Firefox keep the clear lens.
  '--mtx-slider-thumb-backdrop-filter-active': SLIDER_LENS,
  '--mtx-slider-thumb-shadow-active': layers(
    `inset 0 0 0 1px ${black(0.2)}`,
    `inset 1px 0 0 ${black(0.18)}`,
    `inset -1px 0 0 ${black(0.18)}`,
    `inset 0 4px 4px -2px ${white(0.7)}`,
    `inset 0 -4px 4px -2px ${white(0.7)}`,
    `0 6px 10px ${black(0.08)}`,
  ),
  // The trough of the pill tabs stays flat, so it reads as BEHIND the raised pill.
  '--mtx-tabs-pill-radius': '9999px',
  '--mtx-tabs-pill-list-backdrop': 'blur(10px) saturate(1.25)',
  '--mtx-tabs-pill-list-image': `linear-gradient(180deg, ${black(0.03)}, ${black(0.03)})`,
  '--mtx-tabs-pill-list-shadow': `inset 0 0 0 0.5px ${black(0.05)}`,
  '--mtx-tabs-pill-image': 'none',
  '--mtx-tabs-pill-shadow': layers(
    edge(black(0.055)),
    sides(black(0.1)),
    `0 1px 4px ${black(0.08)}`,
  ),
  '--mtx-btn-outline-image':
    'linear-gradient(180deg, rgba(246, 246, 246, 0.8) 0%, rgba(241, 241, 241, 0.8) 9%, rgba(237, 237, 237, 0.8) 24%, rgba(237, 237, 237, 0.8) 36%, rgba(242, 242, 242, 0.8) 55%, rgba(244, 244, 244, 0.8) 100%)',
  '--mtx-btn-outline-image-hover':
    'linear-gradient(180deg, rgba(246, 246, 246, 0.8) 0%, rgba(241, 241, 241, 0.8) 9%, rgba(237, 237, 237, 0.8) 24%, rgba(237, 237, 237, 0.8) 36%, rgba(242, 242, 242, 0.8) 55%, rgba(244, 244, 244, 0.8) 100%)',
  '--mtx-btn-outline-shadow': lightBezel,
  '--mtx-btn-outline-shadow-hover': lightBezel,
  '--mtx-btn-outline-border-width': '0',
  '--mtx-btn-outline-color': '#0b0d10',
  '--mtx-btn-ghost-image': 'none',
  '--mtx-btn-ghost-image-hover': 'none',
  '--mtx-btn-ghost-shadow': 'none',
  '--mtx-btn-ghost-shadow-hover': 'none',
  '--mtx-btn-ghost-backdrop': 'none',
  '--mtx-btn-ghost-backdrop-hover': 'none',
  '--mtx-btn-ghost-color': '#0b0d10',
  '--mtx-btn-soft-image': 'none',
  '--mtx-btn-soft-image-hover': 'none',
  '--mtx-btn-soft-shadow': lightBezel,
  '--mtx-btn-soft-shadow-hover': lightBezel,
  '--mtx-btn-soft-color': '#0b0d10',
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

const darkOutlineImage = `linear-gradient(180deg, ${white(0.215)} 0%, ${white(0.175)} 4px, ${white(0.156)} 9px, ${white(0.156)} calc(100% - 13px), ${white(0.175)} calc(100% - 4px), ${white(0.215)} 100%)`;

/** Dark mode overrides for the same hooks. */
const darkHooks: Record<string, string> = {
  '--mtx-glass-tint': PRIMARY.dark,
  '--mtx-glass-sheet': '#1e1e20',
  '--mtx-glass-edge': '#ffffff',
  '--mtx-btn-shadow': layers(sides(black(0.6)), rim(white(0.2), 1)),
  '--mtx-btn-solid-shadow': darkSolid,
  '--mtx-field-bg': 'rgba(30, 30, 32, 0.72)',
  '--mtx-field-shadow': darkField,
  '--mtx-switch-shadow': `inset 0 0 0 0.5px ${white(0.14)}`,
  '--mtx-slider-track-bg': white(0.14),
  '--mtx-slider-thumb-shadow': `0 0.5px 5px ${black(0.35)}`,
  '--mtx-slider-thumb-shadow-active': layers(
    `inset 0 0 0 1px ${white(0.3)}`,
    `inset 0 4px 4px -2px ${white(0.25)}`,
    `inset 0 -4px 4px -2px ${white(0.25)}`,
    `0 6px 10px ${black(0.25)}`,
  ),
  '--mtx-tabs-pill-list-image': `linear-gradient(180deg, ${white(0.04)}, ${white(0.04)})`,
  '--mtx-tabs-pill-list-shadow': `inset 0 0 0 0.5px ${white(0.08)}`,
  '--mtx-tabs-pill-image': darkOutlineImage,
  '--mtx-tabs-pill-shadow': darkBezel,
  '--mtx-btn-outline-image': darkOutlineImage,
  '--mtx-btn-outline-image-hover': darkOutlineImage,
  '--mtx-btn-outline-shadow': darkBezel,
  '--mtx-btn-outline-shadow-hover': darkBezel,
  '--mtx-btn-outline-color': '#f5f7fa',
  '--mtx-btn-ghost-color': '#f5f7fa',
  '--mtx-btn-soft-shadow': darkBezel,
  '--mtx-btn-soft-shadow-hover': darkBezel,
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
      // Surface — thick frosted glass. The backdrop only tints it, so text stays
      // legible over a photo. A dark hairline marks the edge.
      'surface.bg': 'rgba(252, 252, 252, 0.86)',
      'surface.bgSubtle': 'rgba(240, 240, 242, 0.72)',
      'surface.blur': 'blur(10px) saturate(1.25)',
      'surface.borderColor': 'rgba(0, 0, 0, 0.07)',
      'surface.borderWidth': '1px',
      'surface.shadow': '0 1px 2px rgba(0, 0, 0, 0.05), 0 8px 24px rgba(0, 0, 0, 0.06)',
      'surface.innerGlow': 'inset 0 1px 0 rgba(255, 255, 255, 0.55)',
      // Colors — the macOS control blue
      'colors.primary': PRIMARY.light,
      'colors.onPrimary': '#ffffff',
      'colors.primaryHover': '#0a7fff',
      'colors.primaryActive': '#006ae0',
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
      'radii.md': '8px',
      'radii.lg': '16px',
      'radii.xl': '20px',
      'radii.2xl': '24px',
      ...chartPaletteLight,
    },
    dark: {
      // Surface — dark thick glass, with a light hairline
      'surface.bg': 'rgba(30, 30, 32, 0.78)',
      'surface.bgSubtle': 'rgba(44, 44, 46, 0.6)',
      'surface.blur': 'blur(14px) saturate(1.25)',
      'surface.borderColor': 'rgba(255, 255, 255, 0.12)',
      'surface.borderWidth': '1px',
      'surface.shadow': '0 1px 2px rgba(0, 0, 0, 0.3), 0 8px 24px rgba(0, 0, 0, 0.25)',
      'surface.innerGlow': 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
      // Colors — Apple dark palette
      'colors.primary': PRIMARY.dark,
      'colors.onPrimary': '#ffffff',
      'colors.primaryHover': '#1f8cff',
      'colors.primaryActive': '#0a6fe0',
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
      'radii.md': '8px',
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
      max: 1,
      step: 0.02,
      unit: '',
      defaultValue: 0.86,
      tokens: {
        'surface.bg': (v) =>
          `color-mix(in srgb, var(--mtx-glass-sheet) ${Math.round(v * 100)}%, transparent)`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'slider',
      key: 'edge',
      label: 'Edge Strength',
      min: 0,
      max: 0.3,
      step: 0.01,
      unit: '',
      defaultValue: 0.07,
      tokens: {
        'surface.borderColor': (v) =>
          `color-mix(in srgb, var(--mtx-glass-edge) ${Math.round(v * 100)}%, transparent)`,
      },
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      type: 'color',
      key: 'tint',
      label: 'Glass Tint',
      token: 'colors.primary',
      derive: {
        '--mtx-glass-tint': (v) => v,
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
        'radii.md': (v) => `${Math.round(v * 0.5)}px`,
        'radii.lg': (v) => `${v}px`,
        'radii.xl': (v) => `${Math.round(v * 1.25)}px`,
        'radii.2xl': (v) => `${Math.round(v * 1.5)}px`,
      },
      format: (v) => `${v}px`,
    },
    iconStrokeControl,
  ],
  presets: {
    frost: {
      label: 'Frost',
      swatch: PRIMARY.light,
      light: {
        'colors.primary': PRIMARY.light,
        'colors.bgBase': '#f5f5f7',
        'surface.bg': 'rgba(252, 252, 252, 0.86)',
        'surface.borderColor': 'rgba(0, 0, 0, 0.07)',
      },
      dark: {
        'colors.primary': PRIMARY.dark,
        'colors.bgBase': '#1c1c1e',
        'surface.bg': 'rgba(30, 30, 32, 0.78)',
        'surface.borderColor': 'rgba(255, 255, 255, 0.12)',
      },
    },
    zinc: {
      label: 'Zinc',
      swatch: '#52525b',
      light: {
        'colors.primary': '#3f3f46',
        'colors.bgBase': '#f4f4f5',
        'surface.bg': 'rgba(250, 250, 250, 0.86)',
        'surface.borderColor': 'rgba(63, 63, 70, 0.15)',
      },
      dark: {
        'colors.primary': '#e4e4e7',
        'colors.onPrimary': '#18181b',
        'colors.bgBase': '#18181b',
        'surface.bg': 'rgba(39, 39, 42, 0.78)',
        'surface.borderColor': 'rgba(228, 228, 231, 0.1)',
      },
    },
    sapphire: {
      label: 'Sapphire',
      swatch: '#5856d6',
      light: {
        'colors.primary': '#5856d6',
        'colors.bgBase': '#f0f0ff',
        'surface.bg': 'rgba(240, 240, 255, 0.86)',
        'surface.borderColor': 'rgba(88, 86, 214, 0.15)',
      },
      dark: {
        'colors.primary': '#7d7aff',
        'colors.bgBase': '#1c1c2e',
        'surface.bg': 'rgba(28, 28, 46, 0.78)',
        'surface.borderColor': 'rgba(125, 122, 255, 0.12)',
      },
    },
    rose: {
      label: 'Rose',
      swatch: '#ff375f',
      light: {
        'colors.primary': '#ff375f',
        'colors.bgBase': '#fff5f5',
        'surface.bg': 'rgba(255, 245, 245, 0.86)',
        'surface.borderColor': 'rgba(255, 55, 95, 0.12)',
      },
      dark: {
        'colors.primary': '#ff6482',
        'colors.bgBase': '#2c1c1e',
        'surface.bg': 'rgba(44, 28, 30, 0.78)',
        'surface.borderColor': 'rgba(255, 100, 130, 0.1)',
      },
    },
  },
};
