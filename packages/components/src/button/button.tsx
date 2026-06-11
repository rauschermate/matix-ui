'use client';

import { forwardRef } from 'react';
import { Button as ButtonPrimitive } from '@base-ui-components/react/button';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './button.styles';

// ── Types ──────────────────────────────────────────────────────────

type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'soft' | 'link' | 'destructive';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<ButtonPrimitive.Props, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Native button type — defaults to 'button' */
  type?: 'button' | 'submit' | 'reset';
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = 'solid', size = 'md', sx: overrideSx, disabled, children, ...props },
    ref
  ) {
    // No useMatixConfig() — animation is pure CSS with prefers-reduced-motion
    return (
      <ButtonPrimitive
        ref={ref}
        disabled={disabled}
        data-variant={variant}
        data-size={size}
        className={(state) =>
          stylex.props(
            styles.base,
            styles[variant],
            styles[size],
            animationStyles.transition, // CSS handles reduced-motion natively
            state.disabled && styles.disabled,
            styles.focusVisible,
            overrideSx,
          ).className
        }
        {...props}
      >
        {children}
      </ButtonPrimitive>
    );
  }
);

Button.displayName = 'Button';
