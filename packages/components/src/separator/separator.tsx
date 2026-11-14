// No "use client" directive — this is a server component

import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes } from 'react';
import { styles } from './separator.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type SeparatorOrientation = 'horizontal' | 'vertical';
type SeparatorSpacing = 'none' | 'sm' | 'md' | 'lg' | 'xl';

interface SeparatorProps extends Omit<
  HTMLAttributes<HTMLHRElement>,
  'className' | 'style' | 'role' | 'children'
> {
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
  ...props
}: SeparatorProps) {
  return (
    <hr
      {...props}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={!decorative ? orientation : undefined}
      className={cx(
        props,
        styles.base,
        decorative ? styles.decorative : styles.semantic,
        styles[orientation],
        styles[`${orientation}-${spacing}`],
        overrideSx,
      )}
    />
  );
}
