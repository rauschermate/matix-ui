'use client';

import { forwardRef, type ReactNode } from 'react';
import { Progress as ProgressPrimitive } from '@base-ui/react/progress';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './progress.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type ProgressSize = 'sm' | 'md' | 'lg';
type ProgressVariant = 'default' | 'success' | 'warning' | 'destructive';

interface ProgressProps extends Omit<ProgressPrimitive.Root.Props, 'className' | 'value'> {
  /** Current value. Omit (or pass null) for indeterminate state. */
  value?: number | null;
  size?: ProgressSize;
  /** The color of the bar. Default: `default` (the primary color) */
  variant?: ProgressVariant;
  label?: ReactNode;
  showValue?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    size = 'md',
    variant = 'default',
    label,
    showValue = false,
    sx: overrideSx,
    value,
    min = 0,
    max = 100,
    ...props
  },
  ref,
) {
  const isIndeterminate = value == null;
  const percentage =
    !isIndeterminate && max > min
      ? Math.round(((Number(value) - Number(min)) / (Number(max) - Number(min))) * 100)
      : null;

  return (
    <ProgressPrimitive.Root
      ref={ref}
      value={value ?? null}
      min={min}
      max={max}
      // Base UI announces value / 100, which ignores min and max. Announce the
      // same percentage the label shows.
      getAriaValueText={
        props.format === undefined
          ? (_, current) => (current == null ? 'indeterminate progress' : `${percentage}%`)
          : undefined
      }
      {...props}
      className={cx(props, styles.root, overrideSx)}
    >
      {(label != null || showValue) && (
        <div {...stylex.props(styles.labelRow)}>
          {label != null && (
            <ProgressPrimitive.Label className={stylex.props(styles.label).className}>
              {label}
            </ProgressPrimitive.Label>
          )}
          {showValue && percentage != null && (
            <span {...stylex.props(styles.valueLabel)}>{percentage}%</span>
          )}
        </div>
      )}
      <ProgressPrimitive.Track
        className={
          stylex.props(
            styles.track,
            size === 'sm' && styles.trackSm,
            size === 'lg' && styles.trackLg,
          ).className
        }
      >
        <ProgressPrimitive.Indicator
          className={(state) =>
            stylex.props(
              styles.indicator,
              variant !== 'default' && styles[variant],
              state.status === 'indeterminate' && styles.indicatorIndeterminate,
            ).className
          }
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
});
