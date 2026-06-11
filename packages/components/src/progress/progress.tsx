'use client';

import { forwardRef, type ReactNode } from 'react';
import { Progress as ProgressPrimitive } from '@base-ui-components/react/progress';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './progress.styles';

// ── Types ──────────────────────────────────────────────────────────

type ProgressSize = 'sm' | 'md' | 'lg';

interface ProgressProps extends Omit<ProgressPrimitive.Root.Props, 'className' | 'value'> {
  /** Current value. Omit (or pass null) for indeterminate state. */
  value?: number | null;
  size?: ProgressSize;
  label?: ReactNode;
  showValue?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  function Progress(
    { size = 'md', label, showValue = false, sx: overrideSx, value, max = 100, ...props },
    ref
  ) {
    const isIndeterminate = value == null;
    const percentage =
      !isIndeterminate && max > 0 ? Math.round((Number(value) / Number(max)) * 100) : null;

    return (
      <ProgressPrimitive.Root
        ref={ref}
        value={value ?? null}
        max={max}
        {...props}
        className={stylex.props(styles.root, overrideSx).className}
      >
        {(label != null || showValue) && (
          <div {...stylex.props(styles.labelRow)}>
            {label != null && (
              <ProgressPrimitive.Label
                className={stylex.props(styles.label).className}
              >
                {label}
              </ProgressPrimitive.Label>
            )}
            {showValue && percentage != null && (
              <span {...stylex.props(styles.valueLabel)}>{percentage}%</span>
            )}
          </div>
        )}
        <ProgressPrimitive.Track
          className={stylex.props(
            styles.track,
            size === 'sm' && styles.trackSm,
            size === 'lg' && styles.trackLg,
          ).className}
        >
          <ProgressPrimitive.Indicator
            className={(state) =>
              stylex.props(
                styles.indicator,
                state.status === 'indeterminate' && styles.indicatorIndeterminate,
              ).className
            }
          />
        </ProgressPrimitive.Track>
      </ProgressPrimitive.Root>
    );
  }
);
