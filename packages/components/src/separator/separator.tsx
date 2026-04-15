// No "use client" directive — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './separator.styles';

// ── Types ──────────────────────────────────────────────────────────

type SeparatorOrientation = 'horizontal' | 'vertical';
type SeparatorSpacing = 'none' | 'sm' | 'md' | 'lg' | 'xl';

interface SeparatorProps {
  orientation?: SeparatorOrientation;
  /** Perpendicular margin around the separator */
  spacing?: SeparatorSpacing;
  /** When true, the separator is purely visual — no ARIA role */
  decorative?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export function Separator({
  orientation = 'horizontal',
  spacing = 'md',
  decorative = true,
  sx: overrideSx,
}: SeparatorProps) {
  return (
    <hr
      role={decorative ? 'none' : 'separator'}
      aria-orientation={!decorative ? orientation : undefined}
      {...stylex.props(
        styles.base,
        decorative ? styles.decorative : styles.semantic,
        styles[orientation],
        styles[`${orientation}-${spacing}`],
        overrideSx,
      )}
    />
  );
}
