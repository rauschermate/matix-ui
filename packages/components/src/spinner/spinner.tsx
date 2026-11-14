// No "use client" directive — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes } from 'react';
import { styles } from './spinner.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

interface SpinnerProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'className' | 'style' | 'children'
> {
  size?: SpinnerSize;
  /**
   * Text that screen readers announce. Defaults to "Loading…". Set `null` when
   * visible text already says what loads, for example inside a "Saving…" button.
   */
  label?: string | null;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export function Spinner({
  size = 'md',
  label = 'Loading\u2026',
  sx: overrideSx,
  ...props
}: SpinnerProps) {
  const decorative = label === null;
  return (
    // Screen readers announce the content of a live region, not its name, so the
    // label is hidden text inside the status rather than an aria-label.
    <span
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative ? true : undefined}
      {...props}
      className={cx(props, styles.root, styles[size], overrideSx)}
    >
      {!decorative && <span {...stylex.props(styles.label)}>{label}</span>}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        width="100%"
        height="100%"
        {...stylex.props(styles.svg)}
      >
        {/* Track circle */}
        <circle
          cx="12"
          cy="12"
          r="9"
          strokeWidth="2.5"
          strokeLinecap="round"
          {...stylex.props(styles.track)}
        />
        {/* Indicator arc — approx 25% of circumference */}
        <path
          d="M12 3 A9 9 0 0 1 21 12"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          {...stylex.props(styles.indicator)}
        />
      </svg>
    </span>
  );
}
