// No "use client" directive — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { ChartPoint, PathPoint } from '../core/types';
import type { CurveType } from '../core/path';
import { linePath, areaPath } from '../core/path';
import { toColumnar, seriesExtent, downsampleIndices } from '../core/data';
import { linearScale } from '../core/linear-scale';
import { styles as chartStyles, strokeSlot, fillSlot } from '../internal/chart.styles';

// ── Types ──────────────────────────────────────────────────────────

type SparklineVariant = 'line' | 'area';

interface SparklineProps {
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

// ── Styles ─────────────────────────────────────────────────────────

const sparklineStyles = stylex.create({
  root: {
    display: 'inline-block',
    verticalAlign: 'middle',
    flexShrink: 0,
  },
});

// ── Component ──────────────────────────────────────────────────────

export function Sparkline({
  data,
  width = 120,
  height = 32,
  variant = 'line',
  curve = 'monotone',
  animate = false,
  colorIndex = 0,
  label,
  sx: overrideSx,
}: SparklineProps) {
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

  const a11yProps = label
    ? { role: 'img' as const, 'aria-label': label }
    : { 'aria-hidden': 'true' as const };

  return (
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
  );
}
