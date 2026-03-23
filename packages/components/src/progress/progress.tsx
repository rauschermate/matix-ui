'use client';

import { forwardRef, type ReactNode } from 'react';
import { Progress as BaseProgress } from '@base-ui-components/react/progress';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './progress.styles';

// ── Types ──────────────────────────────────────────────────────────

type ProgressSize = 'sm' | 'md' | 'lg';

interface ProgressProps extends Omit<BaseProgress.Root.Props, 'className'> {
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
      <BaseProgress.Root
        ref={ref}
        value={value}
        max={max}
        {...props}
        className={stylex.props(styles.root, overrideSx).className}
      >
        {(label != null || showValue) && (
          <div {...stylex.props(styles.labelRow)}>
            {label != null && (
              <BaseProgress.Label
                className={stylex.props(styles.label).className}
              >
                {label}
              </BaseProgress.Label>
            )}
            {showValue && percentage != null && (
              <span {...stylex.props(styles.valueLabel)}>{percentage}%</span>
            )}
          </div>
        )}
        <BaseProgress.Track
          className={stylex.props(
            styles.track,
            size === 'sm' && styles.trackSm,
            size === 'lg' && styles.trackLg,
          ).className}
        >
          <BaseProgress.Indicator
            className={(state) =>
              stylex.props(
                styles.indicator,
                state.status === 'indeterminate' && styles.indicatorIndeterminate,
              ).className
            }
          />
        </BaseProgress.Track>
      </BaseProgress.Root>
    );
  }
);
