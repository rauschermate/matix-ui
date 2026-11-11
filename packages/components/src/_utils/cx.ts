import * as stylex from '@stylexjs/stylex';
import type { CompiledStyles, InlineStyles, StyleXArray } from '@stylexjs/stylex';

type Style = StyleXArray<
  CompiledStyles | boolean | null | undefined | Readonly<[CompiledStyles, InlineStyles]>
>;

/**
 * Returns a part's StyleX classes plus a `className` that reached it from
 * outside. Base UI passes the outer part's `className` to a `render` element,
 * and a `{...stylex.props()}` spread passes one too. Spread after the incoming
 * props, a plain `className` would replace the part's own classes.
 *
 * The incoming classes are appended. Class order does not decide the cascade:
 * matix rules carry an id boost, so on a conflict the part's own value wins,
 * and `sx` stays the way to override.
 */
export function cx(props: object, ...styles: Style[]): string | undefined {
  const own = stylex.props(...styles).className;
  const incoming = (props as { className?: unknown }).className;
  return typeof incoming === 'string' && incoming ? (own ? `${own} ${incoming}` : incoming) : own;
}
