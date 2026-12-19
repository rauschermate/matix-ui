/**
 * Color derivation for matix/ui themes.
 *
 * Every derived color is a CSS `color-mix(in oklab, …)` string — the browser
 * does the math at paint time, so expressions stay valid for any seed a user
 * picks and keep tracking `var()` references they contain. OKLab, not OKLCH:
 * OKLCH interpolates hue, so a tinted anchor rotates the seed's hue.
 * JavaScript is only used to make *discrete* choices CSS can't express across
 * two candidate tokens: which direction a hover ramp moves, and which
 * foreground a fill needs. Those decisions read the seed's OKLab lightness at
 * derive time (customize page / theme authoring), never at paint time.
 *
 * The percentages below are calibrated so that deriving from the zinc seed
 * (#71717a) reproduces the hand-designed zinc palette in `colors.stylex.ts`
 * within ~1 lightness point. Stock presets pin their designed values on top,
 * so derivation only takes over when a user picks a custom seed.
 */

const SPACE = 'in oklab';
const WHITE = '#ffffff';
const BLACK = '#000000';

/** `color-mix(in oklab, seed keep%, anchor)` */
export function mix(seed: string, keepPct: number, anchor: string): string {
  return `color-mix(${SPACE}, ${seed} ${keepPct}%, ${anchor})`;
}

const OKLAB_MIX = /^color-mix\(in oklab,\s*(.+?)\s+([\d.]+)%,\s*(.+)\)$/;

type Lab = [number, number, number];

/**
 * OKLab coordinates of a `#rgb`/`#rrggbb` color, or of a `mix()` of two such
 * colors. The ramp steps are `mix()` strings, and `contrastText` reads the
 * FILL step, so the mix must resolve: OKLab interpolation is linear, so the
 * mix is the weighted sum of its endpoints.
 * Other input (named colors, `var()`, other color functions from the
 * free-text field) returns 0.5 so downstream direction choices stay sane.
 */
function oklab(color: string): Lab {
  return parseOklab(color) ?? [0.5, 0, 0];
}

function parseOklab(color: string): Lab | null {
  const mixed = color.trim().match(OKLAB_MIX);
  if (mixed) {
    const a = parseOklab(mixed[1]);
    const b = parseOklab(mixed[3]);
    if (!a || !b) return null;
    const p = Number(mixed[2]) / 100;
    return [a[0] * p + b[0] * (1 - p), a[1] * p + b[1] * (1 - p), a[2] * p + b[2] * (1 - p)];
  }
  let h = color.trim().replace(/^#/, '');
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  const lin = (i: number) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const r = lin(0);
  const g = lin(2);
  const b = lin(4);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/**
 * A `#rrggbb` for a hex color or a `mix()` of hex colors, or null for anything
 * else. A native color input accepts only this form, and the derived steps are
 * `color-mix()` strings.
 */
export function toHex(color: string): string | null {
  const lab = parseOklab(color);
  if (!lab) return null;
  const [L, a, b] = lab;
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${linear
    .map((c) => {
      const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
      return Math.round(Math.min(Math.max(v, 0), 1) * 255)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
}

export function oklabLightness(hex: string): number {
  return oklab(hex)[0];
}

/** OKLCH chroma of a hex colour — how far it is from grey. */
export function oklabChroma(hex: string): number {
  const [, a, b] = oklab(hex);
  return Math.hypot(a, b);
}

// ─── Interactive states ───────────────────────────────────────────────────────

/**
 * Ramp constants, shared with the expressions in `colors.stylex.ts`, which
 * inline them (`defineVars` values have to be statically analyzable).
 * `derive.test.ts` asserts the two agree — they were 0.25/78 here against
 * 0.35/76 there, so the customize export drifted from the library default for
 * every seed.
 *
 * The seed the user picks is step 500. The primary FILL sits one step further
 * along the ramp, so a picked colour reads as the brand value and the button is
 * the deeper variant of it — 88/78/68 are the scale's own percentages for
 * 600/700/800, so the fill and its states land exactly on those steps.
 *
 * Destructive keeps the older 88/76 pair: its seed is a designed value chosen
 * for contrast on white, not a brand colour a user picks.
 */
export const RAMP_THRESHOLD_LIGHT = 0.35;
export const RAMP_THRESHOLD_DARK = 0.8;
/**
 * The percentages `colors.stylex.ts` inlines for the primary fill and states.
 *
 * They are the mid-anchor table's rows for 600/700/800. The CSS default can
 * only express this case: picking a step by the seed's lightness needs a branch
 * on a number, and `l` is readable only inside `oklch(from …)`, never in the
 * surrounding calc. So a pinned seed gets its ramp ends through the derive maps
 * — the customize page, theme authoring, the exported CSS — while the pure-CSS
 * default stays on the mid-tone rule. `derive.test.ts` holds the two together.
 */
export const PRIMARY_FILL_PCT = 88;
export const PRIMARY_HOVER_PCT = 78;
export const PRIMARY_ACTIVE_PCT = 68;
export const DESTRUCTIVE_HOVER_PCT = 88;
export const DESTRUCTIVE_ACTIVE_PCT = 76;

/**
 * Which steps the solid fill and its states use, from where the pick sits.
 *
 * A mid-tone pick uses 600/700/800 in light and 400/300/200 in dark — the
 * button is the deeper variant of the brand colour, and in dark it sits lighter
 * than the pick because that is the direction with room.
 *
 * A pick anchored at an end uses the ramp's extremes instead: 950 in light and
 * 50 in dark, stepping inward for hover and active. That is how a near-black
 * primary keeps a near-black button in light and a near-white one in dark, off
 * a single ramp, instead of needing a separate seed per appearance.
 */
export function primarySteps(
  seed: string,
  isDark: boolean,
): { fill: number; hover: number; active: number } {
  if (scaleAnchor(seed) === 500) {
    return isDark ? { fill: 400, hover: 300, active: 200 } : { fill: 600, hover: 700, active: 800 };
  }
  return isDark ? { fill: 50, hover: 100, active: 200 } : { fill: 950, hover: 900, active: 800 };
}

/**
 * The solid primary fill and its interactive states, as colours.
 *
 * Every value is a step of the seed's own ramp, so the fill always has a
 * distinguishable hover: the ramp is spread by construction, whatever the pick.
 */
export function primaryStates(
  seed: string,
  isDark: boolean,
): { fill: string; hover: string; active: string } {
  const steps = primarySteps(seed, isDark);
  const scale = primaryScale(seed);
  const at = (n: number) => scale[`--mtx-primary-${n}`];
  return { fill: at(steps.fill), hover: at(steps.hover), active: at(steps.active) };
}

/**
 * OKLab lightness at which a fill stops needing light text.
 *
 * Inlined as the `0.58` in the `onPrimary`/`onDestructive` expressions in
 * `colors.stylex.ts` — `defineVars` values have to be statically analyzable,
 * so the number can't be imported there. `derive.test.ts` asserts the two
 * agree.
 */
export const ON_COLOR_THRESHOLD = 0.58;

/**
 * Readable text for content sitting ON a solid fill.
 *
 * Flips between the fgBase/fgInverse pair: light fills get the dark one, dark
 * fills get the light one. (Which token holds "dark" depends on the appearance,
 * hence the isDark switch.) Pass the FILL, not the seed — with the fill a step
 * away from the seed the two can disagree.
 *
 * References the stable `--colors-fg-*` hook aliases rather than hashed StyleX
 * names — importing the compiled token module here would drag the StyleX
 * runtime into plain-node consumers (the theme-css generator).
 */
export function contrastText(seed: string, isDark: boolean): string {
  const needsDarkText = oklabLightness(seed) >= ON_COLOR_THRESHOLD;
  const fgBase = `var(--colors-fg-base, ${isDark ? '#fafafa' : '#09090b'})`;
  const fgInverse = `var(--colors-fg-inverse, ${isDark ? '#09090b' : '#fafafa'})`;
  const darkText = isDark ? fgInverse : fgBase;
  const lightText = isDark ? fgBase : fgInverse;
  return needsDarkText ? darkText : lightText;
}

type DeriveFn = (value: string, isDark: boolean) => string;

// ─── Scales ───────────────────────────────────────────────────────────────────

/**
 * Tailwind-style 50…950 scale derived from one seed, emitted as
 * `--mtx-primary-<step>` custom properties. 50 is always the lightest step
 * regardless of seed lightness. Percentages approximate Tailwind's lightness
 * spacing (calibrated against blue-500).
 *
 * Nothing in the library reads these — they are an escape hatch for app code
 * that needs the user's primary at a specific tint, so they ship even though no
 * component or theme consumes one.
 */
type Row = readonly [step: number, keepPct: number, anchor: string | null];

/**
 * Where the picked colour sits on its own ramp.
 *
 * A mid-tone pick anchors at 500 and the ramp runs both ways from it. A pick
 * too close to an extreme cannot do that — half its ramp collapses into a band
 * of near-identical shades (zinc at 500 gave six visually black steps). Those
 * anchor at the END they already occupy, and the whole ramp runs away from
 * them, which keeps the pick exact AND spreads the other ten steps.
 */
export const DARK_PIN_MAX_L = 0.3;
export const LIGHT_PIN_MIN_L = 0.9;
/** A vivid pale colour (yellow ~0.90) is not a near-white, so chroma gates it. */
export const LIGHT_PIN_MAX_C = 0.06;

/**
 * Seed at 500 — the ramp runs both ways.
 *
 * The percentages are not arbitrary and not evenly spaced: they reproduce
 * Tailwind's own lightness curve, matching blue-50…950 within 0.01 L at every
 * step. A step number therefore means roughly what someone coming from
 * Tailwind expects it to mean.
 *
 * Even spacing would be worse, not better. Tailwind's gaps run 0.039 to 0.097
 * L (a 2.5x spread; ours is 2.1x) because the light end is where subtle
 * background tints live and needs fine control, while the middle steps are
 * distinct UI colours that want separating. Flattening it to a constant 0.069
 * would coarsen 50-200 and crowd 400-600.
 */
const SCALE_MID: readonly Row[] = [
  [50, 8, WHITE],
  [100, 20, WHITE],
  [200, 34, WHITE],
  [300, 53, WHITE],
  [400, 76, WHITE],
  [500, 100, null],
  [600, 88, BLACK],
  [700, 78, BLACK],
  [800, 68, BLACK],
  [900, 60, BLACK],
  [950, 45, BLACK],
];

/** Seed at 950 — a near-black pick; every other step lightens away from it. */
const SCALE_DARK_PIN: readonly Row[] = [
  [50, 4, WHITE],
  [100, 9, WHITE],
  [200, 17, WHITE],
  [300, 27, WHITE],
  [400, 38, WHITE],
  [500, 50, WHITE],
  [600, 62, WHITE],
  [700, 73, WHITE],
  [800, 83, WHITE],
  [900, 92, WHITE],
  [950, 100, null],
];

/** Seed at 50 — a near-white pick; the mirror of the above. */
const SCALE_LIGHT_PIN: readonly Row[] = [
  [50, 100, null],
  [100, 92, BLACK],
  [200, 83, BLACK],
  [300, 73, BLACK],
  [400, 62, BLACK],
  [500, 50, BLACK],
  [600, 38, BLACK],
  [700, 27, BLACK],
  [800, 17, BLACK],
  [900, 9, BLACK],
  [950, 4, BLACK],
];

export type ScaleAnchor = 50 | 500 | 950;

/** Which step the picked colour occupies, from its own lightness and chroma. */
export function scaleAnchor(seed: string): ScaleAnchor {
  const [l, a, b] = oklab(seed);
  if (l < DARK_PIN_MAX_L) return 950;
  if (l > LIGHT_PIN_MIN_L && Math.hypot(a, b) < LIGHT_PIN_MAX_C) return 50;
  return 500;
}

function scaleRows(anchor: ScaleAnchor): readonly Row[] {
  if (anchor === 950) return SCALE_DARK_PIN;
  if (anchor === 50) return SCALE_LIGHT_PIN;
  return SCALE_MID;
}

const SCALE = SCALE_MID;

export const SCALE_STEPS: readonly number[] = SCALE.map(([step]) => step);

function scaleFrom(seed: string, prefix: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [step, pct, anchor] of scaleRows(scaleAnchor(seed))) {
    out[`--mtx-${prefix}-${step}`] = anchor === null ? seed : mix(seed, pct, anchor);
  }
  return out;
}

export function primaryScale(seed: string): Record<string, string> {
  return scaleFrom(seed, 'primary');
}

/** The same ramp off the neutral seed, as `--mtx-base-<step>`. */
export function baseScale(seed: string): Record<string, string> {
  return scaleFrom(seed, 'base');
}

/** Per-step derive entries, so a lookup doesn't rebuild the whole ramp. */
function scaleEntries(prefix: string): Array<[string, DeriveFn]> {
  // Read the row at call time, not build time: which table applies depends on
  // the seed, and the seed is the argument.
  return SCALE_MID.map(([step]) => [
    `--mtx-${prefix}-${step}`,
    (v: string) => scaleFrom(v, prefix)[`--mtx-${prefix}-${step}`],
  ]);
}

// ─── Neutrals from one base seed ─────────────────────────────────────────────

/**
 * The full neutral ramp (backgrounds, foregrounds, borders, surface) derived
 * from a single base seed — the palette's hue carrier, conceptually the
 * mid-gray (zinc-500 for the stock look). Percentages reproduce zinc when
 * seeded with #71717a.
 */
export function neutrals(seed: string, isDark: boolean): Record<string, string> {
  // These three are bound rather than inlined because each is used three or
  // four times below — border IS bgMuted, surface.bg IS bgBase, and so on.
  // The binding is what states that they are deliberately the same colour;
  // inlining would let a later edit move one and silently break the pairing.
  if (!isDark) {
    const bgBase = mix(seed, 3, WHITE);
    const bgSubtle = mix(seed, 7, WHITE);
    const bgMuted = mix(seed, 17, WHITE);
    return {
      'colors.bgBase': bgBase,
      'colors.bgSubtle': bgSubtle,
      'colors.bgMuted': bgMuted,
      'colors.bgInverse': mix(seed, 24, BLACK),
      'colors.fgBase': mix(seed, 24, BLACK),
      'colors.fgSubtle': mix(seed, 68, BLACK),
      'colors.fgMuted': seed,
      'colors.fgInverse': mix(seed, 3, WHITE),
      'colors.border': bgMuted,
      'colors.borderSubtle': bgSubtle,
      'colors.borderStrong': mix(seed, 64, WHITE),
      'surface.bg': bgBase,
      'surface.bgSubtle': bgSubtle,
      'surface.borderColor': bgMuted,
    };
  }
  const bgBase = mix(seed, 24, BLACK);
  const bgSubtle = mix(seed, 34, BLACK);
  const bgMuted = mix(seed, 45, BLACK);
  return {
    'colors.bgBase': bgBase,
    'colors.bgSubtle': bgSubtle,
    'colors.bgMuted': bgMuted,
    'colors.bgInverse': mix(seed, 3, WHITE),
    'colors.fgBase': mix(seed, 3, WHITE),
    'colors.fgSubtle': mix(seed, 27, WHITE),
    'colors.fgMuted': mix(seed, 64, WHITE),
    'colors.fgInverse': bgBase,
    'colors.border': bgMuted,
    'colors.borderSubtle': bgSubtle,
    'colors.borderStrong': mix(seed, 80, BLACK),
    'surface.bg': bgBase,
    'surface.bgSubtle': bgSubtle,
    'surface.borderColor': bgMuted,
  };
}

// ─── Prebuilt derive maps for theme controls ─────────────────────────────────

const NEUTRAL_KEYS = Object.keys(neutrals('#71717a', false));

/** Derive map for a "Base" color control: the neutral ramp, plus the 50–950 scale. */
export function neutralDeriveMap(): Record<string, DeriveFn> {
  return {
    ...Object.fromEntries(
      NEUTRAL_KEYS.map((key) => [key, (v: string, isDark: boolean) => neutrals(v, isDark)[key]]),
    ),
    ...Object.fromEntries(scaleEntries('base')),
  };
}

/** Derive map for a "Primary" color control: states, on-color, 50–950 scale. */
export function primaryDeriveMap(): Record<string, DeriveFn> {
  return {
    // The picked colour is step 500; the fill is the deeper step next to it.
    'colors.primary': (v, isDark) => primaryStates(v, isDark).fill,
    'colors.primaryHover': (v, isDark) => primaryStates(v, isDark).hover,
    'colors.primaryActive': (v, isDark) => primaryStates(v, isDark).active,
    // The on-colour rides on the fill, not on the seed.
    'colors.onPrimary': (v, isDark) => contrastText(primaryStates(v, isDark).fill, isDark),
    ...Object.fromEntries(scaleEntries('primary')),
  };
}
