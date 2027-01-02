/**
 * Theme definition format for matix/ui prebuilt themes.
 *
 * Each theme describes:
 *   1. Token overrides (CSS variable values for light and dark mode)
 *   2. Customize page controls (sliders, pickers, toggles)
 *   3. Preset variants within the theme (e.g., color tints)
 */

export interface ThemeDefinition {
  /** Unique identifier (used in URLs and config) */
  id: string;
  /** Display name */
  name: string;
  /** Short description shown in theme picker */
  description: string;
  /** Token values — maps semantic token keys to CSS values */
  tokens: {
    light: Record<string, string>;
    dark: Record<string, string>;
  };
  /** Controls rendered in the customize panel */
  controls: ThemeControl[];
  /** Named preset variants within this theme */
  presets?: Record<string, ThemePreset>;
  /** Plain CSS custom properties emitted to `<id>.css` — see ThemeHooks */
  hooks?: ThemeHooks;
  /** Changes under `prefers-reduced-transparency: reduce` */
  reducedTransparency?: ThemeAdjustment;
  /**
   * Changes under `prefers-contrast: more`. This one replaces
   * `reducedTransparency` when both media features match, so it must repeat
   * the values that both need.
   */
  moreContrast?: ThemeAdjustment;
}

/**
 * Values a theme changes under an accessibility media feature. Each token and
 * hook must also have a normal value in the theme. The generators write both
 * halves: `<id>.theme.ts` for the tokens and `<id>.css` for the hooks.
 */
export interface ThemeAdjustment {
  tokens: ThemeDefinition['tokens'];
  hooks: ThemeHooks;
}

/**
 * Plain CSS custom properties a theme sets — the `--mtx-*` component hooks that
 * Button, Field, Switch, Slider and Progress read through `var()`, plus any
 * intermediate variables those hooks derive from.
 *
 * These can't be StyleX tokens: `defineVars` hashes its names, and component
 * styles reference these as string literals precisely so themes authored
 * outside the compiler can set them. And they can't live in `tokens` either —
 * that map is only applied by the docs app's runtime, so a library consumer
 * would get nothing.
 *
 * `scripts/generate-theme-css.mjs` emits them as a stylesheet the package
 * exports, which is what makes a theme installable without any JS. Run
 * `bun run gen:theme-css` after editing; CI checks the output is in sync.
 *
 * The set of hooks components actually read is the `hooks` manifest in
 * `hooks.stylex.ts` — components import those constants, and `hooks.test.ts`
 * fails on any `--mtx-*` key here that no component reads (theme-internal
 * variables like `--mtx-skeu-*` are namespaced and exempt).
 */
export interface ThemeHooks {
  /** Emitted under `[data-theme='<id>']` — applies in both appearances. */
  base: Record<string, string>;
  /** Emitted under the dark-appearance selectors, overriding `base`. */
  dark?: Record<string, string>;
}

export interface ThemePreset {
  label: string;
  swatch: string;
  light: Record<string, string>;
  dark: Record<string, string>;
}

export type ThemeControl =
  | ThemeColorControl
  | ThemeSliderControl
  | ThemeSelectControl
  | ThemeToggleControl;

export interface ThemeColorControl {
  type: 'color';
  key: string;
  label: string;
  /** Short explanation shown in an info tooltip next to the label. */
  info?: string;
  /**
   * Semantic token key this control maps to. A raw `--mtx-*` custom property
   * is also valid — used for pure seeds (`--mtx-base`) that exist only to be
   * derived from and don't map to a StyleX token themselves.
   */
  token: string;
  /**
   * Tokens auto-derived from this control's value (hover/active states,
   * on-colors, the neutral ramp). Derivation runs off the effective seed —
   * the user's pick, or the active preset's — and a preset that pins a
   * derived token keeps its pin until the user takes over the seed control.
   * Emit `color-mix(in oklab, …)` expressions; JS only decides
   * discrete direction choices (see `derive.ts`).
   */
  derive?: Record<string, (value: string, isDark: boolean) => string>;
}

export interface ThemeSliderControl {
  type: 'slider';
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultValue: number;
  /** Maps token keys to value transform functions */
  tokens: Record<string, (value: number) => string>;
  /** Display formatter for the current value label */
  format?: (value: number) => string;
}

export interface ThemeSelectControl {
  type: 'select';
  key: string;
  label: string;
  options: { label: string; value: string }[];
  token: string;
  defaultValue: string;
}

export interface ThemeToggleControl {
  type: 'toggle';
  key: string;
  label: string;
  defaultValue: boolean;
  tokens: Record<string, { on: string; off: string }>;
}
