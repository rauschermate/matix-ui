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

/**
 * OKLab/OKLCH lightness of a `#rgb`/`#rrggbb` color, in [0, 1].
 * Non-hex input (named colors, color functions from the free-text field)
 * returns 0.5 so downstream direction choices stay sane.
 */
export function oklabLightness(hex: string): number {
  let h = hex.trim().replace(/^#/, '');
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return 0.5;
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
  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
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
export const PRIMARY_FILL_PCT = 88;
export const PRIMARY_HOVER_PCT = 78;
export const PRIMARY_ACTIVE_PCT = 68;
export const DESTRUCTIVE_HOVER_PCT = 88;
export const DESTRUCTIVE_ACTIVE_PCT = 76;

/**
 * Which way a fill moves to gain contrast against the page.
 *
 * Darken on light appearance, lighten on dark. Seeds too close to an extreme to
 * move that way clamp to the only direction available, which is what the
 * per-appearance threshold encodes: in light only a near-black seed (below
 * 0.35) lightens, in dark only a near-white one (above 0.80) darkens. That
 * clamp is why no seed can produce a fill and a hover that look the same.
 */
function rampAnchor(seed: string, isDark: boolean): string {
  const threshold = isDark ? RAMP_THRESHOLD_DARK : RAMP_THRESHOLD_LIGHT;
  return oklabLightness(seed) < threshold ? WHITE : BLACK;
}

/**
 * The solid primary fill and its interactive states, one step apart along the
 * ramp. In light appearance these are steps 600/700/800; where the direction
 * flips they are 400/300/200, which is the only way a near-black or near-white
 * seed can keep its states distinguishable.
 */
export function primaryStates(
  seed: string,
  isDark: boolean,
): { fill: string; hover: string; active: string } {
  const anchor = rampAnchor(seed, isDark);
  return {
    fill: mix(seed, PRIMARY_FILL_PCT, anchor),
    hover: mix(seed, PRIMARY_HOVER_PCT, anchor),
    active: mix(seed, PRIMARY_ACTIVE_PCT, anchor),
  };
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
 * Flips between the fgBase/fgInverse pair: light fills get the dark one,
 * dark fills get the light one. (Which token holds "dark" depends on the
 * appearance, hence the isDark switch.)
 *
 * References the stable `--colors-fg-*` hook aliases rather than hashed
 * StyleX names — importing the compiled token module here would drag the
 * StyleX runtime into plain-node consumers (the theme-css generator).
 * Fallbacks are the zinc value for the current appearance.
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
const SCALE: ReadonlyArray<readonly [number, number, string]> = [
  [50, 8, WHITE],
  [100, 20, WHITE],
  [200, 34, WHITE],
  [300, 53, WHITE],
  [400, 76, WHITE],
  [500, 100, WHITE],
  [600, 88, BLACK],
  [700, 78, BLACK],
  [800, 68, BLACK],
  [900, 60, BLACK],
  [950, 45, BLACK],
];

/** The step numbers, in order — 50 lightest through 950 darkest. */
export const SCALE_STEPS: readonly number[] = SCALE.map(([step]) => step);

function scaleFrom(seed: string, prefix: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [step, pct, anchor] of SCALE) {
    out[`--mtx-${prefix}-${step}`] = pct === 100 ? seed : mix(seed, pct, anchor);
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
  return SCALE.map(([step, pct, anchor]) => [
    `--mtx-${prefix}-${step}`,
    (v: string) => (pct === 100 ? v : mix(v, pct, anchor)),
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
