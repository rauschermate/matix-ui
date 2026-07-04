'use client';

import { useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { bisectNearest } from '../core/data';
import { formatTimeValue, formatValue } from '../core/format';
import { linePath } from '../core/path';
import type { CurveType } from '../core/path';
import type { ChartSeries, PathPoint } from '../core/types';
import { Grid, XAxis, YAxis } from '../internal/axes';
import { fillSlot, strokeSlot, styles } from '../internal/chart.styles';
import { Legend } from '../internal/legend';
import { Tooltip } from '../internal/tooltip';
import type { TooltipRow } from '../internal/tooltip';
import { useCartesian } from '../internal/use-cartesian';
import { useHoverIndex } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';

export interface LineChartProps {
  series: readonly ChartSeries[];
  /** Plot height in px. Default 280. */
  height?: number;
  /** Interpolation between points. Default `'curved'`. */
  curve?: CurveType;
  showXAxis?: boolean;
  showYAxis?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  /** Legend renders only when there are ≥ 2 series. Default true. */
  showLegend?: boolean;
  /** Draw-in animation on mount. Default true; respects reduced-motion. */
  animate?: boolean;
  /** LTTB downsampling budget override — see {@link useCartesian}. */
  maxPoints?: number;
  /** Force the y domain instead of deriving it from the data. */
  yDomain?: readonly [number, number];
  /** Accessible chart description. Defaults to the joined series labels. */
  label?: string;
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

/**
 * Multi-series line chart. Zero-dependency SVG: responsive width, fixed
 * height, nice y ticks, optional time x axis, hover crosshair + tooltip.
 *
 * Colors follow series identity (their `id`/order), never their rank in the
 * data, so a legend and the marks always agree.
 */
export function LineChart(props: LineChartProps) {
  const [ref, width] = useMeasuredWidth<HTMLDivElement>();
  return (
    <div ref={ref} {...stylex.props(styles.container, props.sx)}>
      {width > 0 && <LineChartInner width={width} {...props} />}
    </div>
  );
}

function LineChartInner({
  width,
  series,
  height = 280,
  curve = 'curved',
  showXAxis = true,
  showYAxis = true,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  animate = true,
  maxPoints,
  yDomain,
  label,
  showLabel = false,
}: LineChartProps & { width: number }) {
  const cart = useCartesian({ series, width, height, showXAxis, showYAxis, maxPoints, yDomain });
  const [hoverIndex, handlers] = useHoverIndex(cart.snap);

  // One `d` per series from the downsampled columns. Keyed on cartesian
  // state + curve so hover re-renders reuse the strings (and never restart
  // the enter animation).
  const linePaths = useMemo(
    () =>
      cart.columns.map((col) => {
        const points: PathPoint[] = col.ys.map((y, i) =>
          y === null ? null : { x: cart.xScale(col.xs[i]), y: cart.yScale(y) },
        );
        return linePath(points, curve);
      }),
    [cart.columns, cart.xScale, cart.yScale, curve],
  );

  const hover = useMemo(() => {
    if (hoverIndex == null || cart.columns.length === 0) return null;
    const primary = cart.columns[0];
    if (hoverIndex < 0 || hoverIndex >= primary.xs.length) return null;
    const targetX = primary.xs[hoverIndex];
    const dots: Array<{ x: number; y: number; index: number }> = [];
    const rows: TooltipRow[] = [];
    cart.columns.forEach((col, i) => {
      const idx = bisectNearest(col.xs, targetX);
      if (idx < 0) return;
      const y = col.ys[idx];
      if (y === null) return;
      dots.push({ x: cart.xScale(col.xs[idx]), y: cart.yScale(y), index: i });
      rows.push({ seriesIndex: i, label: series[i].label ?? series[i].id, value: formatValue(y) });
    });
    const title =
      cart.isTime && cart.timeUnit ? formatTimeValue(targetX, cart.timeUnit) : formatValue(targetX);
    return { x: cart.xScale(targetX), rows, dots, title };
  }, [hoverIndex, cart, series]);

  const chartLabel = label ?? series.map((s) => s.label ?? s.id).join(', ');
  const plot = cart.plot;

  return (
    <>
      {showLabel && label && <div {...stylex.props(styles.title)}>{label}</div>}
      <svg
        role="img"
        aria-label={chartLabel}
        viewBox={`0 0 ${width} ${height}`}
        height={height}
        {...stylex.props(styles.svg)}
        {...(showTooltip ? handlers : {})}
      >
        {showGrid && <Grid plot={plot} ticks={cart.yTicks} />}
        {showXAxis && <XAxis plot={plot} ticks={cart.xTicks} />}
        {showYAxis && <YAxis plot={plot} ticks={cart.yTicks} />}

        <g aria-hidden="true">
          {series.map((s, i) => (
            <path
              key={s.id}
              d={linePaths[i]}
              pathLength={animate ? 1 : undefined}
              {...stylex.props(styles.line, strokeSlot(i), animate && styles.lineEnter)}
            />
          ))}
        </g>

        {showTooltip && hover && (
          <g aria-hidden="true">
            <line
              x1={hover.x}
              x2={hover.x}
              y1={plot.top}
              y2={plot.top + plot.height}
              {...stylex.props(styles.crosshair)}
            />
            {hover.dots.map((dot) => (
              <circle
                key={dot.index}
                cx={dot.x}
                cy={dot.y}
                r={4}
                {...stylex.props(fillSlot(dot.index), styles.crosshairDot)}
              />
            ))}
          </g>
        )}
      </svg>

      {showTooltip && hover && (
        <Tooltip
          x={hover.x}
          y={plot.top + 8}
          containerWidth={width}
          title={hover.title}
          rows={hover.rows}
        />
      )}
      {showLegend && <Legend series={series} />}
    </>
  );
}
