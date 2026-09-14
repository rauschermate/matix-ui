import type { ThemeDefinition } from './types';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';
import { neutralDeriveMap, primaryDeriveMap } from '../derive';

/**
 * Modern — soft depth, after Cloudflare's Kumo.
 *
 * Kumo builds an emphasis button out of four layers: a vertical gradient from
 * the brand lifted toward white down to the brand itself, an inset top
 * highlight, a ring one shade darker than the fill, and a low diffuse drop.
 * This theme ports that material to every control.
 *
 * The one change is how the gradient is expressed. Kumo mixes named brand
 * colors; here the gloss is a translucent WHITE overlay on top of whatever
 * `colors.primary` resolves to. Components already paint the primary as
 * `background-color`, so an overlay re-derives itself for any hue the user
 * picks — no color-mix chain per variant, and the customize page's primary
 * control drives the whole material for free.
 *
 * Depth comes from two inks, never one:
 *
 *   edge   a hairline at the element's boundary, doing the work a border does
 *   drop   a soft diffuse shadow below it
 *
 * Both scale with `--mtx-mod-elevation`. Kumo's own switch thumb is
 * `0 0 1px 0.5px edge, 0 1px 2px drop`, and that pairing is the theme's
 * signature — a single-layer shadow reads flat next to it.
 *
 * ── Where each part ends up ─────────────────────────────────────────────
 *
 *   tokens   semantic keys the docs app resolves to compiled StyleX vars and
 *            applies as inline styles. JS-only, by nature.
 *   hooks    plain `--mtx-*` custom properties, emitted to modern.css by
 *            `bun run gen:theme-css`. This is what makes the theme work for a
 *            consumer who just imports the stylesheet — no runtime required.
 *
 * Edit `hooks` here, never the generated CSS.
 */

// ── Derivation seeds ────────────────────────────────────────────────────────
// The sliders and the generated stylesheet share these transforms, so a slider
// at its default position produces exactly the value the CSS ships with.

const GLOSS_DEFAULT = 18;
const ELEVATION_DEFAULT = 1;
const RADIUS_DEFAULT = 8;

/** The radius scale, as ratios of the base. Shared by the slider and the tokens. */
const radiusScale: Record<string, (v: number) => string> = {
  'radii.sm': (v) => `${Math.round(v * 0.625)}px`,
  'radii.md': (v) => `${v}px`,
  'radii.lg': (v) => `${Math.round(v * 1.5)}px`,
  'radii.xl': (v) => `${Math.round(v * 2)}px`,
  'radii.2xl': (v) => `${Math.round(v * 3)}px`,
};

const defaultRadii = Object.fromEntries(
  Object.entries(radiusScale).map(([token, fn]) => [token, fn(RADIUS_DEFAULT)]),
);

/**
 * A slice of the gloss overlay, as a fraction of the user's gloss setting.
 * `--mtx-mod-gloss` is a bare number so it can be scaled before it becomes a
 * percentage — `calc()` cannot multiply two percentages.
 */
const sheen = (mult: number) =>
  `color-mix(in srgb, #ffffff calc(var(--mtx-mod-gloss) * ${mult}%), transparent)`;

const ramp = (top: string, bottom: string) => `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`;

/** Elevation-scaled drop shadow. Offsets collapse to 0 when elevation is 0. */
const drop = (y: number, blur: number) =>
  `0 calc(${y}px * var(--mtx-mod-elevation)) calc(${blur}px * var(--mtx-mod-elevation)) var(--mtx-mod-drop)`;

/** The hairline. Inset so it lands inside the radius and needs no border box. */
const edge = 'inset 0 0 0 1px var(--mtx-mod-edge)';
/** The darker ring an emphasis fill carries, one shade under the fill itself. */
const rim = 'inset 0 0 0 1px rgba(0, 0, 0, 0.14)';

// ── Component hooks ─────────────────────────────────────────────────────────

const baseHooks: Record<string, string> = {
  // Tunables — the customize sliders override these inline.
  '--mtx-mod-gloss': `${GLOSS_DEFAULT}`,
  '--mtx-mod-elevation': `${ELEVATION_DEFAULT}`,

  // The two inks. In light appearance the edge is a dark hairline; in dark it
  // inverts to a light one, because a dark surface separates by catching light
  // at its top edge rather than by casting a line.
  '--mtx-mod-edge': 'rgba(0, 0, 0, 0.12)',
  '--mtx-mod-drop': 'rgba(0, 0, 0, 0.08)',

  // Focus is neutral, not brand-colored — Kumo rings at 50% of a near-black so
  // the ring stays legible against a primary-filled control, which a
  // primary-colored ring cannot.
  '--mtx-mod-focus': 'rgba(10, 10, 10, 0.5)',

  // ── Button ──
  // Base carries the emphasis material: `solid` and `destructive` both read it,
  // and both paint a saturated background-color for the gloss to sit on.
  // Neutral variants opt out below.
  '--mtx-btn-image': ramp(sheen(1), 'transparent'),
  '--mtx-btn-image-hover': ramp(sheen(1.7), 'transparent'),
  '--mtx-btn-image-active': ramp('transparent', sheen(0.6)),
  '--mtx-btn-shadow': [`inset 0 1px 0 ${sheen(1.6)}`, rim, drop(1, 2)].join(', '),
  '--mtx-btn-shadow-hover': [`inset 0 1px 0 ${sheen(2)}`, rim, drop(2, 5)].join(', '),
  '--mtx-btn-shadow-active': ['inset 0 1px 2px rgba(0, 0, 0, 0.22)', rim].join(', '),
  '--mtx-btn-transform-active': 'translateY(0.5px)',

  // Outline is Kumo's `secondary`: a hairline plus a low drop, no gloss. A
  // white overlay on a transparent background paints a grey haze, not a sheen.
  '--mtx-btn-outline-image': 'none',
  '--mtx-btn-outline-image-hover': 'none',
  '--mtx-btn-outline-border': 'transparent',
  '--mtx-btn-outline-shadow': [edge, drop(1, 2)].join(', '),
  '--mtx-btn-outline-shadow-hover': [edge, drop(2, 4)].join(', '),

  // Ghost stays flat at rest — its hover is a background tint, nothing more.
  '--mtx-btn-ghost-image': 'none',
  '--mtx-btn-ghost-image-hover': 'none',
  '--mtx-btn-ghost-shadow': 'none',
  '--mtx-btn-ghost-shadow-hover': 'none',

  // Soft sits between the two: a tinted fill earns a hairline and a whisper of
  // gloss, but not the emphasis ring.
  '--mtx-btn-soft-image': ramp(sheen(0.45), 'transparent'),
  '--mtx-btn-soft-image-hover': ramp(sheen(0.7), 'transparent'),
  '--mtx-btn-soft-shadow': edge,
  '--mtx-btn-soft-shadow-hover': [edge, drop(1, 2)].join(', '),

  '--mtx-btn-link-image': 'none',
  '--mtx-btn-link-shadow': 'none',

  // ── Field ──
  // A field is recessed, but only just: a single inset hairline at the top
  // where a lip would cast, and no drop shadow at all.
  '--mtx-field-image': 'none',
  '--mtx-field-border-color': 'var(--mtx-mod-edge)',
  '--mtx-field-border-width': '1px',
  '--mtx-field-shadow': 'inset 0 1px 1px rgba(0, 0, 0, 0.04)',
  '--mtx-field-ring': 'var(--mtx-mod-focus)',

  // ── Switch ──
  // Unchecked is a neutral well; checked reuses the button's emphasis material
  // so an "on" switch and a primary button read as the same surface.
  '--mtx-switch-image': 'none',
  '--mtx-switch-shadow': ['inset 0 1px 2px rgba(0, 0, 0, 0.10)', edge].join(', '),
  '--mtx-switch-image-checked': ramp(sheen(1), 'transparent'),
  '--mtx-switch-shadow-checked': [`inset 0 1px 0 ${sheen(1.4)}`, rim].join(', '),
  '--mtx-switch-shadow-checked-hover': [`inset 0 1px 0 ${sheen(1.8)}`, rim, drop(1, 3)].join(', '),

  // ── Slider / Progress ──
  // The thumb is Kumo's exact two-part shadow — the pairing the whole theme
  // is built on, at its smallest.
  '--mtx-slider-track-image': 'none',
  '--mtx-slider-track-shadow': 'inset 0 1px 2px rgba(0, 0, 0, 0.10)',
  '--mtx-slider-thumb-image': ramp(sheen(0.8), 'transparent'),
  '--mtx-slider-thumb-shadow': [
    '0 0 1px 0.5px var(--mtx-mod-edge)',
    drop(1, 2),
    `inset 0 1px 0 ${sheen(1.2)}`,
  ].join(', '),
  '--mtx-progress-image': 'none',
  '--mtx-progress-shadow': 'inset 0 1px 2px rgba(0, 0, 0, 0.10)',
};

/**
 * Dark mode. Only the inks flip. The gloss overlays stay identical: a
 * translucent white highlight is what reads as "lit from above" on a dark
 * fill exactly as it does on a light one, so re-deriving them would be wrong.
 */
const darkHooks: Record<string, string> = {
  '--mtx-mod-edge': 'rgba(255, 255, 255, 0.10)',
  '--mtx-mod-drop': 'rgba(0, 0, 0, 0.32)',
  '--mtx-mod-focus': 'rgba(233, 233, 233, 0.5)',

  // A dark control has no light behind it to recess into, so the inner wells
  // deepen rather than relying on a faint black at low alpha.
  '--mtx-field-shadow': 'inset 0 1px 1px rgba(0, 0, 0, 0.25)',
  '--mtx-switch-shadow': ['inset 0 1px 2px rgba(0, 0, 0, 0.35)', edge].join(', '),
  '--mtx-slider-track-shadow': 'inset 0 1px 2px rgba(0, 0, 0, 0.35)',
  '--mtx-progress-shadow': 'inset 0 1px 2px rgba(0, 0, 0, 0.35)',
};

// ── Neutral ramps ───────────────────────────────────────────────────────────
// Kumo stacks four greys: canvas (the page), elevated, recessed, and base (a
// card). A card is LIGHTER than the page in dark appearance and equal-or-
// lighter in light appearance, which is what makes surfaces read as lifted
// without a heavy shadow.

const lightNeutrals = {
  '--mtx-base': '#737373',
  'colors.bgBase': '#fbfbfb',
  'colors.bgSubtle': '#f2f2f2',
  'colors.fgBase': '#171717',
  'colors.fgMuted': '#737373',
  'colors.border': '#e6e6e6',
};

const darkNeutrals = {
  '--mtx-base': '#737373',
  'colors.bgBase': '#0a0a0a',
  'colors.bgSubtle': '#141414',
  'colors.fgBase': '#f5f5f5',
  'colors.fgMuted': '#a1a1a1',
  'colors.border': '#333333',
};

const PRIMARY = (hex: string) => ({ 'colors.primary': hex });

export const modernTheme: ThemeDefinition = {
  id: 'modern',
  name: 'Modern',
  description: 'Soft inner and outer shadows, subtle gradients, hairline edges',
  tokens: {
    light: {
      ...lightNeutrals,
      'colors.primary': '#056dff',
      'colors.onPrimary': '#ffffff',
      'colors.primaryHover': '#035bd7',
      'colors.primaryActive': '#034fbe',
      'surface.bg': '#ffffff',
      'surface.bgSubtle': '#f8f8f8',
      'surface.blur': 'none',
      'surface.borderColor': 'rgba(10, 10, 10, 0.1)',
      'surface.borderWidth': '1px',
      'surface.shadow': '0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 0 1px 0.5px rgba(0, 0, 0, 0.06)',
      'surface.innerGlow': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.6)',
      ...defaultRadii,
      'shadows.xs': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      'shadows.sm': '0 0 1px 0.5px rgba(0, 0, 0, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      'shadows.md': '0 2px 4px -1px rgba(0, 0, 0, 0.06), 0 4px 8px -2px rgba(0, 0, 0, 0.05)',
      'shadows.lg': '0 4px 8px -2px rgba(0, 0, 0, 0.06), 0 12px 20px -6px rgba(0, 0, 0, 0.06)',
      'shadows.xl': '0 8px 16px -4px rgba(0, 0, 0, 0.05), 0 20px 25px -5px rgba(0, 0, 0, 0.04)',
      ...chartPaletteLight,
    },
    dark: {
      ...darkNeutrals,
      'colors.primary': '#045ede',
      'colors.onPrimary': '#ffffff',
      'colors.primaryHover': '#3482ff',
      'colors.primaryActive': '#056dff',
      'surface.bg': '#171717',
      'surface.bgSubtle': '#0f0f0f',
      'surface.blur': 'none',
      'surface.borderColor': 'rgba(255, 255, 255, 0.1)',
      'surface.borderWidth': '1px',
      'surface.shadow': '0 1px 2px 0 rgba(0, 0, 0, 0.32), 0 0 1px 0.5px rgba(255, 255, 255, 0.06)',
      'surface.innerGlow': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
      ...defaultRadii,
      'shadows.xs': '0 1px 2px 0 rgba(0, 0, 0, 0.3)',
      'shadows.sm': '0 0 1px 0.5px rgba(255, 255, 255, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.3)',
      'shadows.md': '0 2px 4px -1px rgba(0, 0, 0, 0.35), 0 4px 8px -2px rgba(0, 0, 0, 0.3)',
      'shadows.lg': '0 4px 8px -2px rgba(0, 0, 0, 0.4), 0 12px 20px -6px rgba(0, 0, 0, 0.35)',
      'shadows.xl': '0 8px 16px -4px rgba(0, 0, 0, 0.45), 0 20px 25px -5px rgba(0, 0, 0, 0.35)',
      ...chartPaletteDark,
    },
  },
  hooks: { base: baseHooks, dark: darkHooks },
  controls: [
    {
      type: 'color',
      key: 'base',
      label: 'Base',
      info: 'Becomes fgMuted — every other neutral (backgrounds, text, borders) is derived from it.',
      token: '--mtx-base',
      derive: neutralDeriveMap(),
    },
    {
      type: 'color',
      key: 'primary',
      label: 'Primary',
      info: 'Becomes primary — the gloss, ring and drop on every filled control derive from it.',
      token: 'colors.primary',
      derive: primaryDeriveMap(),
    },
    {
      type: 'slider',
      key: 'radius',
      label: 'Border Radius',
      min: 0,
      max: 20,
      step: 1,
      unit: 'px',
      defaultValue: RADIUS_DEFAULT,
      tokens: radiusScale,
      format: (v) => `${v}px`,
    },
    {
      type: 'slider',
      key: 'gloss',
      label: 'Gloss',
      min: 0,
      max: 40,
      step: 1,
      unit: '%',
      defaultValue: GLOSS_DEFAULT,
      tokens: { '--mtx-mod-gloss': (v) => `${v}` },
      format: (v) => (v === 0 ? 'Flat' : `${v}%`),
    },
    {
      type: 'slider',
      key: 'elevation',
      label: 'Elevation',
      min: 0,
      max: 3,
      step: 0.1,
      unit: '',
      defaultValue: ELEVATION_DEFAULT,
      tokens: { '--mtx-mod-elevation': (v) => `${v}` },
      format: (v) => (v === 0 ? 'None' : v <= 1 ? 'Low' : v <= 2 ? 'Med' : 'High'),
    },
  ],
  // Presets pin the primary seed and nothing else. The neutrals in `tokens`
  // already stand for every preset, so restating them here would be dead
  // weight — and this theme's depth cues are achromatic on purpose. A
  // primary-tinted bgSubtle would leak the primary into ghost and outline
  // hovers, which are contractually neutral.
  //
  // Hover, active and the on-color derive from the seed; pinning them would
  // freeze a light-appearance choice into dark.
  presets: {
    blue: { label: 'Blue', swatch: '#056dff', light: PRIMARY('#056dff'), dark: PRIMARY('#045ede') },
    orange: {
      label: 'Orange',
      swatch: '#f07900',
      light: PRIMARY('#f07900'),
      dark: PRIMARY('#d16800'),
    },
    violet: {
      label: 'Violet',
      swatch: '#6d45f9',
      light: PRIMARY('#6d45f9'),
      dark: PRIMARY('#5e3ad9'),
    },
    emerald: {
      label: 'Emerald',
      swatch: '#009a66',
      light: PRIMARY('#009a66'),
      dark: PRIMARY('#008558'),
    },
    rose: { label: 'Rose', swatch: '#ec305a', light: PRIMARY('#ec305a'), dark: PRIMARY('#cd294d') },
  },
};
