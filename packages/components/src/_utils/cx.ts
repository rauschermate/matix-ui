import * as stylex from '@stylexjs/stylex';
import type { CompiledStyles, InlineStyles, StyleXArray } from '@stylexjs/stylex';
import type { CSSProperties } from 'react';

type Style = StyleXArray<
  CompiledStyles | boolean | null | undefined | Readonly<[CompiledStyles, InlineStyles]>
>;

/**
 * Returns a part's StyleX `className` and `style`, merged with a `className`
 * and `style` that reached it from outside. Spread it after the incoming
 * props. Base UI passes the outer part's `className` and `style` to a `render`
 * element, and a `{...stylex.props()}` spread passes them too.
 *
 * The `style` holds the values of StyleX dynamic styles, such as
 * `sx={styles.tone(color)}`. Without it the class reaches the element but
 * reads a variable that nothing sets.
 *
 * The incoming classes are appended. Class order does not decide the cascade:
 * matix rules carry an id boost, so on a conflict the part's own value wins,
 * and `sx` stays the way to override. The part's own inline values win too.
 */
export function cx(
  props: object,
  ...styles: Style[]
): { className: string | undefined; style: CSSProperties | undefined } {
  const own = stylex.props(...styles);
  const { className, style } = props as { className?: unknown; style?: unknown };
  return {
    className:
      typeof className === 'string' && className
        ? own.className
          ? `${own.className} ${className}`
          : className
        : own.className,
    style: own.style
      ? typeof style === 'function'
        ? // A Base UI part takes a `style` function of its state.
          (((state: object) => ({ ...style(state), ...own.style })) as CSSProperties)
        : { ...(style as CSSProperties), ...own.style }
      : (style as CSSProperties | undefined),
  };
}
