'use client';

import { forwardRef } from 'react';
import { Toggle as TogglePrimitive } from '@base-ui-components/react/toggle';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './toggle.styles';

// ── Types ──────────────────────────────────────────────────────────

type ToggleSize = 'sm' | 'md' | 'lg';

interface ToggleProps extends Omit<TogglePrimitive.Props, 'className'> {
  size?: ToggleSize;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  function Toggle(
    { size = 'md', sx: overrideSx, children, ...props },
    ref
  ) {
    return (
      <TogglePrimitive
        ref={ref}
        className={(state) =>
          stylex.props(
            styles.base,
            styles[size],
            animationStyles.transition,
            state.pressed && styles.pressed,
            state.disabled && styles.disabled,
            state.focusVisible && styles.focusVisible,
            overrideSx,
          ).className
        }
        {...props}
      >
        {children}
      </TogglePrimitive>
    );
  }
);

Toggle.displayName = 'Toggle';
