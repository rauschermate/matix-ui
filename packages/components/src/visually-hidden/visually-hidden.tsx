// No "use client" directive — this is a server component

import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes } from 'react';
import { styles } from './visually-hidden.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface VisuallyHiddenProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> {
  children: React.ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────
//
// Renders content that is visually hidden but available to screen readers.
// Used to provide accessible labels for icon-only buttons, decorative images, etc.

export function VisuallyHidden({ children, sx: overrideSx, ...props }: VisuallyHiddenProps) {
  return (
    <span {...props} className={cx(props, styles.base, overrideSx)}>
      {children}
    </span>
  );
}
