'use client';

import { forwardRef } from 'react';
import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
import { styles } from './toggle.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type ToggleSize = 'sm' | 'md' | 'lg';

interface ToggleProps extends Omit<TogglePrimitive.Props, 'className'> {
  size?: ToggleSize;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { size = 'md', sx: overrideSx, children, ...props },
  ref,
) {
  return (
    <TogglePrimitive
      ref={ref}
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.base,
          styles[size],
          animationStyles.transition,
          state.pressed && styles.pressed,
          state.disabled && styles.disabled,
          styles.focusVisible,
          overrideSx,
        ).className
      }
    >
      {children}
    </TogglePrimitive>
  );
});

Toggle.displayName = 'Toggle';
