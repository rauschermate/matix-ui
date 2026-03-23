import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';

/**
 * PUBLIC: Convert StyleX styles to a className string.
 * Exported from @matix/core for consumer use.
 */
export function sx(
  ...styles: (StyleXStyles | false | null | undefined)[]
): string | undefined {
  return stylex.props(...styles.filter(Boolean)).className ?? undefined;
}

/**
 * INTERNAL: Create a Base UI-compatible className function from StyleX styles.
 * Maps component state to conditional StyleX styles.
 * Not exported from the public API — couples caller to Base UI state shape.
 */
export function sxState<S extends Record<string, boolean>>(
  base: StyleXStyles,
  stateMap: Partial<Record<keyof S, StyleXStyles>>
): (state: S) => string | undefined {
  return (state: S) => {
    const active = Object.entries(stateMap)
      .filter(([key]) => state[key as keyof S])
      .map(([, style]) => style);
    return sx(base, ...active);
  };
}

/**
 * INTERNAL: Merge StyleX styles with an optional consumer override.
 * Consumer styles always win (StyleX deterministic resolution).
 */
export function sxMerge(
  internal: StyleXStyles,
  override?: StyleXStyles
): StyleXStyles[] {
  return override ? [internal, override] : [internal];
}
