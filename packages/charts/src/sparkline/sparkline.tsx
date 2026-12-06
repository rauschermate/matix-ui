// No "use client" directive — this is a server component

import { useId } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { ChartAccessibilityProps, ChartPoint, PathPoint } from '../core/types';
import type { CurveType } from '../core/path';
import { linePath, areaPath } from '../core/path';
import { toColumnar, seriesExtent, downsampleIndices } from '../core/data';
import { linearScale } from '../core/linear-scale';
import { markStyles as chartStyles, strokeSlot, fillSlot } from '../internal/mark.styles';
import { validateCartesianData } from '../internal/validation';
import { styles as sparklineStyles } from './sparkline.styles';

// ── Types ──────────────────────────────────────────────────────────

type SparklineVariant = 'line' | 'area';

export interface SparklineProps extends ChartAccessibilityProps {
  /** Single series. `y: null` renders as a gap. */
  data: readonly ChartPoint[];
  /** Fixed px width — a sparkline is an inline element, not responsive. */
  width?: number;
  /** Fixed px height. */
  height?: number;
  /** `'area'` adds a soft fill under the line. */
  variant?: SparklineVariant;
  curve?: CurveType;
  /** CSS draw-in when true. Off by default — a stat-tile spark shouldn't animate on every render. */
  animate?: boolean;
  /** Palette slot when composing multiple sparklines. */
  colorIndex?: number;
  /** Accessible description, e.g. "Revenue trend, last 30 days". Required for a11y — omit to render `aria-hidden`. */
  label?: string;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export function Sparkline({
  data,
  width = 120,
  height = 32,
  variant = 'line',
  curve = 'curved',
  animate = false,
  colorIndex = 0,
  label,
  description,
  'aria-describedby': describedBy,
  accessibleData,
  sx: overrideSx,
}: SparklineProps) {
  if (process.env.NODE_ENV !== 'production') {
    validateCartesianData('Sparkline', [{ id: 'sparkline', data }], false, data);
  }
  const descriptionId = useId();
  const dataId = useId();
  const columnar = toColumnar(data);
  const [xMin, xMax] = seriesExtent([columnar], 'x');
  const [yMin, yMax] = seriesExtent([columnar], 'y');
  const xScale = linearScale([xMin, xMax], [1, width - 1]);
  // 2px breathing room top/bottom for the 2px stroke; range is inverted
  // because SVG y grows downward while the domain's max should sit on top.
  const yScale = linearScale([yMin, yMax], [height - 2, 2]);

  const kept = downsampleIndices(columnar.xs, columnar.ys, width * 2);
  const points: PathPoint[] = kept.map((i) => {
    const y = columnar.ys[i];
    return y === null ? null : { x: xScale(columnar.xs[i]), y: yScale(y) };
  });

  const lineD = linePath(points, curve);
  const areaD = variant === 'area' ? areaPath(points, height - 1, curve) : '';

  const hasAccessibleData = accessibleData != null && accessibleData !== false;
  const describedByIds = label
    ? [description ? descriptionId : undefined, hasAccessibleData ? dataId : undefined, describedBy]
        .filter(Boolean)
        .join(' ') || undefined
    : undefined;
  const a11yProps = label
    ? { role: 'img' as const, 'aria-label': label, 'aria-describedby': describedByIds }
    : { 'aria-hidden': 'true' as const };

  return (
    <>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        {...a11yProps}
        {...stylex.props(sparklineStyles.root, overrideSx)}
      >
        {areaD && (
          <path
            d={areaD}
            {...stylex.props(
              fillSlot(colorIndex),
              chartStyles.areaFill,
              animate && chartStyles.fadeEnter,
            )}
          />
        )}
        {lineD && (
          <path
            d={lineD}
            pathLength={animate ? 1 : undefined}
            {...stylex.props(
              chartStyles.line,
              strokeSlot(colorIndex),
              animate && chartStyles.lineEnter,
            )}
          />
        )}
      </svg>
      {label && (description || hasAccessibleData) && (
        <span {...stylex.props(chartStyles.visuallyHidden)}>
          {description && <span id={descriptionId}>{description}</span>}
          {hasAccessibleData && <span id={dataId}>{accessibleData}</span>}
        </span>
      )}
    </>
  );
}
