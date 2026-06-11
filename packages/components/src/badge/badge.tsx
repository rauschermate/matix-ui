// No "use client" directive — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './badge.styles';

// ── Types ──────────────────────────────────────────────────────────

type BadgeVariant = 'solid' | 'outline' | 'soft' | 'success' | 'info' | 'destructive';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export function Badge({
  variant = 'soft',
  size = 'md',
  sx: overrideSx,
  children,
}: BadgeProps) {
  return (
    <span
      {...stylex.props(
        styles.base,
        styles[variant],
        styles[size],
        overrideSx,
      )}
    >
      {children}
    </span>
  );
}
