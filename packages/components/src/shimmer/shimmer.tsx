// No "use client" directive — this is a server component

import type { HTMLAttributes, ReactNode } from 'react';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './shimmer.styles';
import { cx } from '../_utils/cx';

type ShimmerElement = 'span' | 'p' | 'div';

interface ShimmerProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  /** The element to render. Defaults to `'span'`. */
  as?: ShimmerElement;
  /** The time for one pass of the light across the text, in milliseconds. Defaults to `2000`. */
  duration?: number;
  /** Plays one pass, then stops. */
  once?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
  children?: ReactNode;
}

export function Shimmer({
  as: Element = 'span',
  duration,
  once = false,
  sx: overrideSx,
  ...props
}: ShimmerProps) {
  return (
    <Element
      {...props}
      {...cx(
        // A duration is a runtime value, so it cannot be a static StyleX rule.
        { ...props, style: duration != null ? { animationDuration: `${duration}ms` } : undefined },
        styles.root,
        once && styles.once,
        overrideSx,
      )}
    />
  );
}
