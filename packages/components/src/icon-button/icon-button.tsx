'use client';

import { forwardRef } from 'react';
import { Button as ButtonPrimitive } from '@base-ui-components/react/button';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './icon-button.styles';

type IconButtonVariant = 'solid' | 'outline' | 'ghost' | 'soft';
type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface IconButtonProps extends Omit<ButtonPrimitive.Props, 'className'> {
  /** Required for accessibility — describes the icon's action. */
  'aria-label': string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  sx?: StyleXStyles;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { variant = 'ghost', size = 'md', sx: overrideSx, disabled, children, ...props },
    ref,
  ) {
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
            animationStyles.transition,
            state.disabled && styles.disabled,
            state.focusVisible && styles.focusVisible,
            overrideSx,
          ).className
        }
        {...props}
      >
        {children}
      </ButtonPrimitive>
    );
  },
);

IconButton.displayName = 'IconButton';
