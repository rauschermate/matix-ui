'use client';

import { forwardRef, isValidElement } from 'react';
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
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

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'solid',
    size = 'md',
    sx: overrideSx,
    disabled,
    render,
    nativeButton,
    children,
    style,
    ...props
  },
  ref,
) {
  const rendersLink = isValidElement<{ href?: unknown }>(render) && render.props.href != null;
  // Base UI derives the Button state from `disabled` alone, so the styles do
  // not need a className function.
  const { className: own, style: sxStyle } = stylex.props(
    styles.base,
    size === 'xs' && styles.xsRadius,
    styles[variant],
    styles[size],
    animationStyles.transition, // CSS handles reduced-motion natively
    disabled && styles.disabled,
    overrideSx,
  );
  const incoming = (props as { className?: string }).className;

  // No useMatixConfig() — animation is pure CSS with prefers-reduced-motion
  return (
    <ButtonPrimitive
      ref={ref}
      render={render}
      nativeButton={nativeButton ?? !rendersLink}
      disabled={disabled}
      data-variant={variant}
      data-size={size}
      {...props}
      // The merge of `cx`, inlined: Toast renders a Button, and the shared
      // helper chunk would push Toast over its 5 KB budget. For the same reason,
      // the inline values of a dynamic `sx` replace an incoming `style`, not
      // merge with it. Styled matix parts take no `style` prop.
      className={incoming ? `${own} ${incoming}` : own}
      style={sxStyle ?? style}
      // Base UI gives every non-native element role="button". An explicit
      // undefined clears it, so a link keeps its implicit link role.
      {...(rendersLink && { role: props.role })}
    >
      {children}
    </ButtonPrimitive>
  );
});

Button.displayName = 'Button';
