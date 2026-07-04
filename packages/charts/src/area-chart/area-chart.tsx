'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { bisectNearest, toColumnar } from '../core/data';
import { formatTimeValue, formatValue } from '../core/format';
import { areaPath, linePath } from '../core/path';
import type { CurveType } from '../core/path';
import { stackExtent, stackSpans } from '../core/stack';
import type { ChartSeries, PathPoint } from '../core/types';
import { Grid, XAxis, YAxis } from '../internal/axes';
import { areaSolidSlot, fillSlot, stopSlot, strokeSlot, styles } from '../internal/chart.styles';
import { Legend } from '../internal/legend';
import { Tooltip } from '../internal/tooltip';
import type { TooltipRow } from '../internal/tooltip';
import { useCartesian } from '../internal/use-cartesian';
import { useHoverIndex } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';

/**
 * How the filled band under each series looks.
 * - `'gradient'` — the series color at the top edge, fading to fully
 *   transparent at the baseline.
 * - `'opaque'` — the series color at low, uniform opacity; overlapping
 *   series blend.
 * - `'solid'` — a step lighter than the line, no transparency; overlapping
 *   series occlude.
 */
export type AreaFill = 'solid' | 'opaque' | 'gradient';

export interface AreaChartProps {
  series: readonly ChartSeries[];
  /** Plot height in px. Default 280. */
  height?: number;
  /** Interpolation between points. Default `'curved'`. */
  curve?: CurveType;
  /**
   * Fill treatment for the bands. Default `'gradient'`. Ignored when
   * `stacked` — stacked bands use their own solid treatment.
   */
  fill?: AreaFill;
  /**
   * Stack series on top of one another instead of overlaying them. All
   * series must share the same x values, aligned by index. Default false.
   */
  stacked?: boolean;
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
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

/**
 * Filled area chart. Same pipeline as {@link LineChart} but the y domain is
 * anchored at zero and each series paints a fill under its top edge. Set
 * `stacked` to accumulate series into bands (shared, index-aligned x only).
 *
 * Tooltip rows always report a series' own value, never the cumulative
 * stack total.
 */
export function AreaChart(props: AreaChartProps) {
  const [ref, width] = useMeasuredWidth<HTMLDivElement>();
  return (
    <div ref={ref} {...stylex.props(styles.container, props.sx)}>
      {width > 0 && <AreaChartInner width={width} {...props} />}
    </div>
  );
}

function clamp(value: number, lo: number, hi: number): number {
  return value < lo ? lo : value > hi ? hi : value;
}

function AreaChartInner({
  width,
  series,
  height = 280,
  curve = 'curved',
  fill = 'gradient',
  stacked = false,
  showXAxis = true,
  showYAxis = true,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  animate = true,
  maxPoints,
  yDomain,
  label,
}: AreaChartProps & { width: number }) {
  // A stacked domain must cover every band before the scale exists, so it is
  // computed from the full data up front and handed to the pipeline.
  const stackedDomain = useMemo(() => {
    if (!stacked) return undefined;
    const spans = stackSpans(series.map((s) => toColumnar(s.data).ys));
    return stackExtent(spans);
  }, [stacked, series]);

  const cart = useCartesian({
    series,
    width,
    height,
    showXAxis,
    showYAxis,
    maxPoints,
    yDomain: stacked ? (yDomain ?? stackedDomain) : yDomain,
    includeZero: true,
    // Stacked bands must stay index-aligned across series after LTTB.
    sharedSampling: stacked,
  });
  const [hoverIndex, handlers] = useHoverIndex(cart.snap);

  // Gradient defs need document-unique ids — multiple charts share a page.
  // useId's colons are stripped: they terminate a `url(#…)` fragment early.
  const gradientId = useId().replace(/:/g, '');

  // Fill + top-edge `d` per series. Keyed on cartesian state, curve, and
  // stacking so hover re-renders reuse the strings.
  const geom = useMemo(() => {
    const plot = cart.plot;
    if (stacked) {
      const spans = stackSpans(cart.columns.map((col) => col.ys));
      return cart.columns.map((col, s) => {
        const top: PathPoint[] = col.xs.map((x, i) => ({
          x: cart.xScale(x),
          y: cart.yScale(spans[s][i][1]),
        }));
        const base: PathPoint[] = col.xs.map((x, i) => ({
          x: cart.xScale(x),
          y: cart.yScale(spans[s][i][0]),
        }));
        return { fill: areaPath(top, base, curve), line: linePath(top, curve) };
      });
    }
    const zeroY = clamp(cart.yScale(0), plot.top, plot.top + plot.height);
    return cart.columns.map((col) => {
      const top: PathPoint[] = col.ys.map((y, i) =>
        y === null ? null : { x: cart.xScale(col.xs[i]), y: cart.yScale(y) },
      );
      return { fill: areaPath(top, zeroY, curve), line: linePath(top, curve) };
    });
  }, [cart, curve, stacked]);

  const hover = useMemo(() => {
    if (hoverIndex == null || cart.columns.length === 0) return null;
    const primary = cart.columns[0];
    if (hoverIndex < 0 || hoverIndex >= primary.xs.length) return null;
    const targetX = primary.xs[hoverIndex];
    const spans = stacked ? stackSpans(cart.columns.map((col) => col.ys)) : null;
    const dots: Array<{ x: number; y: number; index: number }> = [];
    const rows: TooltipRow[] = [];
    cart.columns.forEach((col, i) => {
      const idx = bisectNearest(col.xs, targetX);
      if (idx < 0) return;
      const y = col.ys[idx];
      if (y === null) return;
      // Dot sits on the band's visible top edge; the row shows the own value.
      const markY = spans ? cart.yScale(spans[i][idx][1]) : cart.yScale(y);
      dots.push({ x: cart.xScale(col.xs[idx]), y: markY, index: i });
      rows.push({ seriesIndex: i, label: series[i].label ?? series[i].id, value: formatValue(y) });
    });
    const title =
      cart.isTime && cart.timeUnit ? formatTimeValue(targetX, cart.timeUnit) : formatValue(targetX);
    return { x: cart.xScale(targetX), rows, dots, title };
  }, [hoverIndex, cart, series, stacked]);

  const chartLabel = label ?? series.map((s) => s.label ?? s.id).join(', ');
  const plot = cart.plot;

  return (
    <>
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

        {!stacked && fill === 'gradient' && (
          <defs>
            {Array.from({ length: Math.min(series.length, 8) }, (_, slot) => (
              <linearGradient key={slot} id={`${gradientId}-s${slot}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" {...stylex.props(stopSlot(slot), styles.gradientStopTop)} />
                <stop offset="1" {...stylex.props(stopSlot(slot), styles.gradientStopBottom)} />
              </linearGradient>
            ))}
          </defs>
        )}

        {/* Series in index order: earlier series paint below later ones. */}
        <g aria-hidden="true">
          {series.map((s, i) => (
            <g key={s.id}>
              {stacked ? (
                <path
                  d={geom[i].fill}
                  {...stylex.props(
                    fillSlot(i),
                    styles.areaFillStacked,
                    animate && styles.fadeEnter,
                  )}
                />
              ) : fill === 'gradient' ? (
                <path
                  d={geom[i].fill}
                  fill={`url(#${gradientId}-s${i % 8})`}
                  {...stylex.props(styles.areaNoStroke, animate && styles.fadeEnter)}
                />
              ) : (
                <path
                  d={geom[i].fill}
                  {...stylex.props(
                    fill === 'solid' ? areaSolidSlot(i) : fillSlot(i),
                    fill === 'solid' ? styles.areaNoStroke : styles.areaFill,
                    animate && styles.fadeEnter,
                  )}
                />
              )}
              <path
                d={geom[i].line}
                pathLength={animate ? 1 : undefined}
                {...stylex.props(styles.line, strokeSlot(i), animate && styles.lineEnter)}
              />
            </g>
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
