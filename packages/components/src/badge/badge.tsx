// No "use client" directive — this is a server component

import type { HTMLAttributes, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './badge.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type BadgeVariant = 'solid' | 'outline' | 'soft' | 'success' | 'warning' | 'info' | 'destructive';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  /**
   * Leading icon. Pair with children for an icon + text badge, or omit children
   * for an icon-only badge (pass `aria-label` so it stays accessible).
   */
  icon?: ReactNode;
  children?: ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
  /** Accessible label — required when rendering an icon-only badge. */
  'aria-label'?: string;
}

// ── Component ──────────────────────────────────────────────────────

export function Badge({
  variant = 'soft',
  size = 'md',
  icon,
  sx: overrideSx,
  children,
  ...rest
}: BadgeProps) {
  const iconOnly = icon != null && children == null;
  const iconOnlyStyle = styles[`${size}IconOnly` as const];

  return (
    <span
      // A bare <span> has an implicit `generic` role, on which ARIA disallows
      // naming — so `aria-label` on an icon-only badge is dropped. `role="img"`
      // makes the label a valid accessible name (icon itself is aria-hidden).
      role={iconOnly ? 'img' : undefined}
      {...rest}
      className={cx(
        rest,
        styles.base,
        styles[variant],
        styles[size],
        iconOnly && iconOnlyStyle,
        overrideSx,
      )}
    >
      {icon != null && (
        <span {...stylex.props(styles.icon)} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
