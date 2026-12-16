'use client';

import { forwardRef, isValidElement } from 'react';
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
import { styles } from './icon-button.styles';
import { cx } from '../_utils/cx';

type IconButtonVariant = 'solid' | 'outline' | 'ghost' | 'soft';
type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface IconButtonProps extends Omit<ButtonPrimitive.Props, 'className'> {
  /** Required for accessibility — describes the icon's action. */
  'aria-label': string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  /**
   * Notification count, drawn as a small dot in the top-end corner. Values over
   * 99 show as "99+". The dot is hidden from assistive tech, so put the count
   * in `aria-label` too.
   */
  count?: number;
  sx?: StyleXStyles;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    variant = 'ghost',
    size = 'md',
    count,
    sx: overrideSx,
    disabled,
    render,
    nativeButton,
    children,
    ...props
  },
  ref,
) {
  const rendersLink = isValidElement<{ href?: unknown }>(render) && render.props.href != null;
  const showCount = count != null && count > 0;

  return (
    <ButtonPrimitive
      ref={ref}
      render={render}
      nativeButton={nativeButton ?? !rendersLink}
      disabled={disabled}
      data-variant={variant}
      data-size={size}
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.base,
          styles[variant],
          styles[size],
          showCount && styles.withCount,
          animationStyles.transition,
          state.disabled && styles.disabled,
          styles.focusVisible,
          overrideSx,
        ).className
      }
      // Base UI gives every non-native element role="button". An explicit
      // undefined clears it, so a link keeps its implicit link role.
      {...(rendersLink ? { role: props.role } : null)}
    >
      {children}
      {showCount && (
        <span aria-hidden="true" {...stylex.props(styles.count)}>
          {count > 99 ? '99+' : count}
        </span>
      )}
    </ButtonPrimitive>
  );
});

IconButton.displayName = 'IconButton';
