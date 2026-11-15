import type { ThemeDefinition } from './types';
import { iconStrokeControl } from './icon-stroke';
import { chartPaletteLight, chartPaletteDark } from './chart-palette';

/**
 * Skeuomorphic — modern skeuomorphism, derived from two seed colors.
 *
 * Only `colors.primary` and `colors.bgBase` are literal. Every gradient, border,
 * shadow and highlight is a `color-mix()` off one of them, so changing the
 * surface color re-derives the whole material instead of leaving grey-blue
 * depth cues on a tinted background — and setting it to #ffffff yields a
 * cleanly achromatic theme. The two literals stay literal because the customize
 * panel binds them to `<input type="color">`, which can only round-trip a hex.
 *
 * ── Where each part ends up ─────────────────────────────────────────────
 *
 *   tokens   semantic keys the docs app resolves to compiled StyleX vars and
 *            applies as inline styles. JS-only, by nature.
 *   hooks    plain `--mtx-*` custom properties, emitted to skeuomorphic.css by
 *            `bun run gen:theme-css`. This is what makes the theme work for a
 *            consumer who just imports the stylesheet — no runtime required.
 *
 * Edit `hooks` here, never the generated CSS.
 */

// ── Derivation seeds ────────────────────────────────────────────────────────
// The sliders and the generated stylesheet share these transforms, so a slider
// at its default position produces exactly the value the CSS ships with.

const TINT_DEFAULT = 18;
const GRADIENT_DEFAULT = 45;
const HIGHLIGHT_DEFAULT = 0.9;
const ELEVATION_DEFAULT = 1;
const RADIUS_DEFAULT = 8;

const tint = (v: number) => `${v}%`;
/** Gradient contrast splits into the two halves of the ramp. */
const lift = (v: number) => `${Math.min(95, Math.round(v * 1.38))}%`;
const sink = (v: number) => `${Math.round(v * 0.67)}%`;

/** The radius scale, as ratios of the base. Shared by the slider and the tokens. */
const radiusScale: Record<string, (v: number) => string> = {
  'radii.xs': (v) => `${Math.round(v * 0.25)}px`,
  'radii.sm': (v) => `${Math.round(v * 0.5)}px`,
  'radii.md': (v) => `${v}px`,
  'radii.lg': (v) => `${Math.round(v * 1.3)}px`,
  'radii.xl': (v) => `${Math.round(v * 1.65)}px`,
  'radii.2xl': (v) => `${Math.round(v * 2)}px`,
};

const defaultRadii = Object.fromEntries(
  Object.entries(radiusScale).map(([token, fn]) => [token, fn(RADIUS_DEFAULT)]),
);

/** `color-mix()` off the surface's own cast shade, at a given opacity. */
const ink = (pct: number) => `color-mix(in srgb, var(--mtx-skeu-ink) ${pct}%, transparent)`;
/** Elevation-scaled drop shadow: offset, blur, then a color. */
const drop = (y: number, blur: number, color: string) =>
  `0 calc(${y}px * var(--mtx-skeu-elevation)) calc(${blur}px * var(--mtx-skeu-elevation)) ${color}`;
const primaryDrop = (y: number, blur: number, pct: number) =>
  drop(y, blur, `color-mix(in srgb, var(--mtx-skeu-primary) ${pct}%, transparent)`);

const ramp = (top: string, bottom: string) => `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`;

// ── Component hooks ─────────────────────────────────────────────────────────

const baseHooks: Record<string, string> = {
  // Seeds. `--colors-bg-base` and `--colors-primary` are stable aliases the token
  // pipeline emits alongside the hashed StyleX names, since static CSS can't
  // reference a hashed name. The fallbacks keep the stylesheet self-sufficient.
  '--mtx-skeu-surface': 'var(--colors-bg-base, #e6e9f0)',
  '--mtx-skeu-primary': 'var(--colors-primary, #5a67d8)',

  // Tunables — the customize sliders override these inline.
  '--mtx-skeu-tint': tint(TINT_DEFAULT),
  '--mtx-skeu-lift': lift(GRADIENT_DEFAULT),
  '--mtx-skeu-sink': sink(GRADIENT_DEFAULT),
  '--mtx-skeu-highlight': `${HIGHLIGHT_DEFAULT}`,
  '--mtx-skeu-elevation': `${ELEVATION_DEFAULT}`,

  // The shade the surface casts: itself pushed toward a cool dark, then pulled
  // `tint` of the way to the primary. At tint 0 the depth is achromatic; higher
  // and it picks up the primary's hue, which is what makes a tinted surface
  // read as one material rather than a colored panel with grey shadows.
  '--mtx-skeu-ink':
    'color-mix(in oklab, var(--mtx-skeu-primary) var(--mtx-skeu-tint), color-mix(in oklab, var(--mtx-skeu-surface) 42%, #3d4557))',

  // Gradient stops: the surface lifted toward white, and sunk toward its ink.
  '--mtx-skeu-hi': 'color-mix(in oklab, #ffffff var(--mtx-skeu-lift), var(--mtx-skeu-surface))',
  '--mtx-skeu-lo':
    'color-mix(in oklab, var(--mtx-skeu-ink) var(--mtx-skeu-sink), var(--mtx-skeu-surface))',

  // Pressed inverts the ramp: the sunk stop moves to the top.
  '--mtx-skeu-hi-pressed':
    'color-mix(in oklab, var(--mtx-skeu-ink) calc(var(--mtx-skeu-sink) * 0.7), var(--mtx-skeu-surface))',
  '--mtx-skeu-lo-pressed':
    'color-mix(in oklab, #ffffff calc(var(--mtx-skeu-lift) * 0.8), var(--mtx-skeu-surface))',

  // Recessed wells (slider track, progress track) run the ramp backwards.
  '--mtx-skeu-well-hi':
    'color-mix(in oklab, var(--mtx-skeu-ink) calc(var(--mtx-skeu-sink) * 1.2), var(--mtx-skeu-surface))',
  '--mtx-skeu-well-lo':
    'color-mix(in oklab, #ffffff calc(var(--mtx-skeu-lift) * 0.55), var(--mtx-skeu-surface))',

  // A shallower well for text fields. The track wells above are opaque bars
  // with nothing on them; a field has to stay light enough behind body text,
  // so it recesses at roughly half their depth.
  '--mtx-skeu-field-hi':
    'color-mix(in oklab, var(--mtx-skeu-ink) calc(var(--mtx-skeu-sink) * 0.55), var(--mtx-skeu-surface))',
  '--mtx-skeu-field-lo':
    'color-mix(in oklab, #ffffff calc(var(--mtx-skeu-lift) * 0.5), var(--mtx-skeu-surface))',

  '--mtx-skeu-edge': ink(28),
  '--mtx-skeu-glow':
    'color-mix(in srgb, #ffffff calc(var(--mtx-skeu-highlight) * 100%), transparent)',

  // Which way an interaction state moves a color: light surfaces darken on
  // hover, dark ones lighten. Flipping this one var lets the primary's
  // hover/active derivations below stay appearance-agnostic.
  '--mtx-skeu-shift': '#000000',

  // ── Button ──
  '--mtx-btn-image': ramp('var(--mtx-skeu-hi)', 'var(--mtx-skeu-lo)'),
  '--mtx-btn-image-active': ramp('var(--mtx-skeu-hi-pressed)', 'var(--mtx-skeu-lo-pressed)'),
  '--mtx-btn-shadow': [
    'inset 0 1px 0 var(--mtx-skeu-glow)',
    `inset 0 -1px 0 ${ink(35)}`,
    drop(6, 14, ink(45)),
    drop(2, 4, ink(25)),
  ].join(', '),
  '--mtx-btn-shadow-hover': [
    'inset 0 1px 0 var(--mtx-skeu-glow)',
    `inset 0 -1px 0 ${ink(40)}`,
    drop(8, 18, ink(50)),
    drop(3, 6, ink(30)),
  ].join(', '),
  '--mtx-btn-shadow-active': [
    `inset 0 2px 4px ${ink(55)}`,
    'inset 0 -1px 0 color-mix(in srgb, #ffffff 60%, transparent)',
    `0 1px 2px ${ink(20)}`,
  ].join(', '),
  '--mtx-btn-transform-active': 'translateY(0.5px)',

  // Solid tracks the same rest → lift → sink arc, with the drop tinted by the
  // primary rather than the surface ink.
  '--mtx-btn-solid-image': ramp(
    'color-mix(in oklab, var(--mtx-skeu-primary) 82%, white)',
    'var(--mtx-skeu-primary)',
  ),
  '--mtx-btn-solid-image-active': ramp(
    'var(--mtx-skeu-primary)',
    'color-mix(in oklab, var(--mtx-skeu-primary) 88%, white)',
  ),
  '--mtx-btn-solid-shadow': [
    'inset 0 1px 0 rgba(255, 255, 255, 0.35)',
    'inset 0 -1px 0 rgba(0, 0, 0, 0.15)',
    primaryDrop(6, 14, 35),
    primaryDrop(2, 4, 25),
  ].join(', '),
  '--mtx-btn-solid-shadow-hover': [
    'inset 0 1px 0 rgba(255, 255, 255, 0.45)',
    'inset 0 -1px 0 rgba(0, 0, 0, 0.18)',
    primaryDrop(8, 18, 42),
    primaryDrop(3, 6, 30),
  ].join(', '),
  '--mtx-btn-solid-shadow-active': [
    'inset 0 2px 4px rgba(0, 0, 0, 0.28)',
    'inset 0 -1px 0 rgba(255, 255, 255, 0.25)',
    '0 1px 2px color-mix(in srgb, var(--mtx-skeu-primary) 20%, transparent)',
  ].join(', '),

  // ── Field / Switch ──
  // A field is something you type into, not something you press: it recesses
  // rather than sitting proud. The ramp runs backwards (dark at the top, where
  // the lip would cast onto it) and there is no outer drop shadow at all —
  // that shadow is what read as "raised" while this aliased the button.
  '--mtx-field-image': ramp('var(--mtx-skeu-field-hi)', 'var(--mtx-skeu-field-lo)'),
  '--mtx-field-border-color': 'var(--mtx-skeu-edge)',
  '--mtx-field-shadow': [
    `inset 0 2px 4px ${ink(38)}`,
    `inset 0 1px 1px ${ink(22)}`,
    'inset 0 -1px 0 color-mix(in srgb, #ffffff 55%, transparent)',
  ].join(', '),
  '--mtx-switch-image': 'var(--mtx-btn-image)',
  '--mtx-switch-shadow': 'var(--mtx-btn-shadow)',
  '--mtx-switch-shadow-hover': 'var(--mtx-btn-shadow-hover)',
  // Checked reuses the solid button's material: the same primary ramp and
  // primary-tinted drop, so an "on" switch and a primary button read as the
  // same surface. The inset well keeps the thumb looking seated in it.
  '--mtx-switch-image-checked': 'var(--mtx-btn-solid-image)',
  '--mtx-switch-shadow-checked': [
    'inset 0 1px 2px rgba(0, 0, 0, 0.22)',
    'inset 0 -1px 0 rgba(255, 255, 255, 0.25)',
    primaryDrop(3, 8, 32),
  ].join(', '),
  '--mtx-switch-shadow-checked-hover': [
    'inset 0 1px 2px rgba(0, 0, 0, 0.26)',
    'inset 0 -1px 0 rgba(255, 255, 255, 0.3)',
    primaryDrop(4, 12, 40),
  ].join(', '),

  // ── Slider / Progress ──
  '--mtx-slider-track-image': ramp('var(--mtx-skeu-well-hi)', 'var(--mtx-skeu-well-lo)'),
  '--mtx-slider-track-shadow': [
    `inset 0 2px 4px ${ink(50)}`,
    'inset 0 -1px 0 color-mix(in srgb, #ffffff 60%, transparent)',
  ].join(', '),
  '--mtx-slider-thumb-image': ramp(
    'color-mix(in oklab, #ffffff 85%, var(--mtx-skeu-surface))',
    'var(--mtx-skeu-lo)',
  ),
  '--mtx-slider-thumb-shadow': [
    'inset 0 1px 0 var(--mtx-skeu-glow)',
    `inset 0 -1px 0 ${ink(35)}`,
    drop(3, 8, ink(45)),
  ].join(', '),
  '--mtx-progress-image': 'var(--mtx-slider-track-image)',
  '--mtx-progress-shadow': 'var(--mtx-slider-track-shadow)',
};

/**
 * Dark mode. Only the anchors flip — the surface casts a near-black shade
 * instead of a cool grey, and the ramp sinks toward black rather than toward
 * its own ink. Every derivation in `baseHooks` still applies, so a custom
 * surface color themes dark exactly as it themes light.
 */
const darkHooks: Record<string, string> = {
  '--mtx-skeu-surface': 'var(--colors-bg-base, #272a3c)',
  '--mtx-skeu-primary': 'var(--colors-primary, #818cf8)',
  '--mtx-skeu-shift': '#ffffff',

  '--mtx-skeu-highlight': '0.1',
  '--mtx-skeu-lift': '14%',
  '--mtx-skeu-sink': '42%',

  '--mtx-skeu-ink':
    'color-mix(in oklab, var(--mtx-skeu-primary) calc(var(--mtx-skeu-tint) * 0.5), color-mix(in oklab, var(--mtx-skeu-surface) 25%, #000000))',

  '--mtx-skeu-hi': 'color-mix(in oklab, #ffffff var(--mtx-skeu-lift), var(--mtx-skeu-surface))',
  '--mtx-skeu-lo': 'color-mix(in oklab, #000000 var(--mtx-skeu-sink), var(--mtx-skeu-surface))',
  '--mtx-skeu-hi-pressed':
    'color-mix(in oklab, #000000 calc(var(--mtx-skeu-sink) * 0.8), var(--mtx-skeu-surface))',
  '--mtx-skeu-lo-pressed':
    'color-mix(in oklab, #ffffff calc(var(--mtx-skeu-lift) * 1.2), var(--mtx-skeu-surface))',
  '--mtx-skeu-well-hi':
    'color-mix(in oklab, #000000 calc(var(--mtx-skeu-sink) * 1.1), var(--mtx-skeu-surface))',
  '--mtx-skeu-well-lo':
    'color-mix(in oklab, #ffffff calc(var(--mtx-skeu-lift) * 0.6), var(--mtx-skeu-surface))',

  // Wells sink toward black in dark, matching how the main ramp inverts.
  '--mtx-skeu-field-hi':
    'color-mix(in oklab, #000000 calc(var(--mtx-skeu-sink) * 0.6), var(--mtx-skeu-surface))',
  '--mtx-skeu-field-lo':
    'color-mix(in oklab, #ffffff calc(var(--mtx-skeu-lift) * 0.55), var(--mtx-skeu-surface))',

  '--mtx-skeu-edge': 'color-mix(in srgb, #ffffff 6%, transparent)',

  '--mtx-field-shadow': [
    `inset 0 2px 5px ${ink(55)}`,
    `inset 0 1px 2px ${ink(35)}`,
    'inset 0 -1px 0 color-mix(in srgb, #ffffff 8%, transparent)',
  ].join(', '),

  // Dark bevels invert: a dim top highlight over a deep bottom shade.
  '--mtx-btn-shadow': [
    'inset 0 1px 0 var(--mtx-skeu-glow)',
    `inset 0 -1px 0 ${ink(50)}`,
    drop(8, 18, ink(55)),
    drop(3, 6, ink(35)),
  ].join(', '),
  '--mtx-btn-shadow-hover': [
    'inset 0 1px 0 color-mix(in srgb, #ffffff 12%, transparent)',
    `inset 0 -1px 0 ${ink(55)}`,
    drop(10, 22, ink(60)),
    drop(4, 8, ink(40)),
  ].join(', '),
  '--mtx-btn-shadow-active': [
    `inset 0 2px 4px ${ink(60)}`,
    'inset 0 -1px 0 color-mix(in srgb, #ffffff 5%, transparent)',
    `0 1px 2px ${ink(30)}`,
  ].join(', '),

  '--mtx-btn-solid-shadow': [
    'inset 0 1px 0 rgba(255, 255, 255, 0.18)',
    'inset 0 -1px 0 rgba(0, 0, 0, 0.4)',
    primaryDrop(8, 18, 30),
    drop(3, 6, 'rgba(0, 0, 0, 0.35)'),
  ].join(', '),
  '--mtx-btn-solid-shadow-hover': [
    'inset 0 1px 0 rgba(255, 255, 255, 0.24)',
    'inset 0 -1px 0 rgba(0, 0, 0, 0.45)',
    primaryDrop(10, 22, 38),
    drop(4, 8, 'rgba(0, 0, 0, 0.4)'),
  ].join(', '),
  '--mtx-btn-solid-shadow-active': [
    'inset 0 2px 4px rgba(0, 0, 0, 0.5)',
    'inset 0 -1px 0 rgba(255, 255, 255, 0.1)',
    '0 1px 2px rgba(0, 0, 0, 0.3)',
  ].join(', '),
};

// ── Semantic tokens ─────────────────────────────────────────────────────────
// Depth cues shared by both appearances; the hooks above flip their anchors.

const derivedSurface: Record<string, string> = {
  'surface.bg': ramp('var(--mtx-skeu-hi)', 'var(--mtx-skeu-lo)'),
  'surface.bgSubtle': ramp('var(--mtx-skeu-lo)', 'var(--mtx-skeu-well-hi)'),
  'surface.blur': 'none',
  'surface.borderColor': 'var(--mtx-skeu-edge)',
  'surface.borderWidth': '1px',
  'surface.shadow': [
    'inset 0 1px 0 var(--mtx-skeu-glow)',
    `inset 0 -1px 0 ${ink(30)}`,
    drop(8, 16, ink(45)),
    drop(2, 4, ink(25)),
  ].join(', '),
  'surface.innerGlow': ['inset 0 1px 0 var(--mtx-skeu-glow)', `inset 0 -1px 0 ${ink(30)}`].join(
    ', ',
  ),
  'colors.bgSubtle': 'color-mix(in oklab, var(--mtx-skeu-ink) 8%, var(--mtx-skeu-surface))',
  'colors.border': ink(32),
  'shadows.sm': drop(2, 6, ink(35)),
  'shadows.md': [drop(6, 16, ink(40)), drop(2, 4, ink(25))].join(', '),
  'shadows.lg': [drop(12, 28, ink(45)), drop(4, 8, ink(30))].join(', '),
  'shadows.xl': [drop(20, 40, ink(50)), drop(8, 16, ink(30))].join(', '),
  ...defaultRadii,
};

/** Hover/active shift toward `--mtx-skeu-shift`, which flips per appearance. */
const primaryHover = (v: string) => `color-mix(in oklab, ${v} 88%, var(--mtx-skeu-shift))`;
const primaryActive = (v: string) => `color-mix(in oklab, ${v} 76%, var(--mtx-skeu-shift))`;

export const skeuomorphicTheme: ThemeDefinition = {
  id: 'skeuomorphic',
  name: 'Skeuomorphic',
  description: 'Modern skeuomorphism — gradient fills, inner highlights, soft outer shadows',
  tokens: {
    light: {
      ...derivedSurface,
      'colors.primary': '#5a67d8',
      'colors.onPrimary': '#ffffff',
      'colors.primaryHover': primaryHover('#5a67d8'),
      'colors.primaryActive': primaryActive('#5a67d8'),
      'colors.bgBase': '#e6e9f0',
      'colors.fgBase': '#2d3142',
      'colors.fgMuted': '#6c7293',
      'colors.overlay': 'color-mix(in srgb, #2d3142 35%, transparent)',
      ...chartPaletteLight,
    },
    dark: {
      ...derivedSurface,
      'colors.primary': '#818cf8',
      'colors.onPrimary': '#1a1c24',
      'colors.primaryHover': primaryHover('#818cf8'),
      'colors.primaryActive': primaryActive('#818cf8'),
      'colors.bgBase': '#272a3c',
      'colors.fgBase': '#eef0f7',
      'colors.fgMuted': '#9ca3b8',
      'colors.overlay': 'color-mix(in srgb, #000000 55%, transparent)',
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
        'colors.primaryHover': primaryHover,
        'colors.primaryActive': primaryActive,
      },
    },
    { type: 'color', key: 'bgBase', label: 'Surface color', token: 'colors.bgBase' },
    {
      type: 'slider',
      key: 'tint',
      label: 'Primary Tint',
      min: 0,
      max: 40,
      step: 1,
      unit: '%',
      defaultValue: TINT_DEFAULT,
      tokens: { '--mtx-skeu-tint': tint },
      format: (v) => (v === 0 ? 'Neutral' : `${v}%`),
    },
    {
      type: 'slider',
      key: 'gradient',
      label: 'Gradient Contrast',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
      defaultValue: GRADIENT_DEFAULT,
      tokens: { '--mtx-skeu-lift': lift, '--mtx-skeu-sink': sink },
      format: (v) => `${v}%`,
    },
    {
      type: 'slider',
      key: 'highlight',
      label: 'Inner Highlight',
      min: 0,
      max: 1,
      step: 0.05,
      unit: '',
      defaultValue: HIGHLIGHT_DEFAULT,
      tokens: { '--mtx-skeu-highlight': (v) => `${v}` },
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
      defaultValue: ELEVATION_DEFAULT,
      tokens: { '--mtx-skeu-elevation': (v) => `${v}` },
      format: (v) => (v === 0 ? 'Flat' : v <= 0.5 ? 'Subtle' : v <= 1 ? 'Soft' : 'Bold'),
    },
    {
      type: 'slider',
      key: 'radius',
      label: 'Border Radius',
      min: 4,
      max: 28,
      step: 1,
      unit: 'px',
      defaultValue: RADIUS_DEFAULT,
      tokens: radiusScale,
      format: (v) => `${v}px`,
    },
    iconStrokeControl,
  ],
  // Presets seed the two literals only — a primary, and a light tint of it for
  // the surface. Everything else re-derives. Override the surface to #ffffff
  // and the theme goes achromatic without touching the primary.
  presets: {
    dove: {
      label: 'Dove',
      swatch: '#5a67d8',
      light: { 'colors.primary': '#5a67d8', 'colors.bgBase': '#e6e9f0' },
      dark: { 'colors.primary': '#818cf8', 'colors.bgBase': '#272a3c' },
    },
    pebble: {
      label: 'Pebble',
      swatch: '#a78968',
      light: { 'colors.primary': '#a78968', 'colors.bgBase': '#ece4d6' },
      dark: { 'colors.primary': '#c4a98a', 'colors.bgBase': '#2e2920' },
    },
    mint: {
      label: 'Mint',
      swatch: '#4fb39b',
      light: { 'colors.primary': '#4fb39b', 'colors.bgBase': '#dfeee9' },
      dark: { 'colors.primary': '#6dd5ba', 'colors.bgBase': '#1f2e2a' },
    },
    // Ink on paper: the primary runs to near-black rather than a mid grey, and
    // stops just short of #000 so the surface still reads as a material with a
    // shade rather than a hole. Dark mode inverts to near-white for the same
    // reason, matching how every other preset lightens its primary.
    paper: {
      label: 'Paper',
      swatch: '#22252b',
      light: { 'colors.primary': '#22252b', 'colors.bgBase': '#ffffff' },
      dark: { 'colors.primary': '#e4e7ec', 'colors.bgBase': '#16181d' },
    },
  },
};
