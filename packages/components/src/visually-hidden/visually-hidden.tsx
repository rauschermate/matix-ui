// No "use client" directive — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './visually-hidden.styles';

// ── Types ──────────────────────────────────────────────────────────

interface VisuallyHiddenProps {
  children: React.ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────
//
// Renders content that is visually hidden but available to screen readers.
// Used to provide accessible labels for icon-only buttons, decorative images, etc.

export function VisuallyHidden({ children, sx: overrideSx }: VisuallyHiddenProps) {
  return (
    <span
      {...stylex.props(
        styles.base,
        overrideSx,
      )}
    >
      {children}
    </span>
  );
}
