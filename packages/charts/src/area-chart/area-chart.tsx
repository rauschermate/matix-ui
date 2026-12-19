'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { toColumnar } from '../core/data';
import { formatChartCategory } from '../core/format';
import { areaPath, linePath } from '../core/path';
import type { CurveType } from '../core/path';
import { stackExtent, stackSpans } from '../core/stack';
import type {
  ChartAccessibilityProps,
  ChartFormattingProps,
  ChartSeries,
  PathPoint,
  ResponsiveChartSizeProps,
} from '../core/types';
import { seriesAccessibleData, useChartAccessibility } from '../internal/accessibility';
import { Grid, XAxis, YAxis } from '../internal/axes';
import {
  fillSlot,
  lightSlot,
  resolveColorSlot,
  stopSlot,
  strokeSlot,
  styles,
} from '../internal/chart.styles';
import { chartAriaLabel, HoverMarks, HoverTooltip, useChartHover } from '../internal/hover';
import { Legend } from '../internal/legend';
import { PlotFrame } from '../internal/plot-frame';
import { useCartesian } from '../internal/use-cartesian';
import { useHoverIndex } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';
import { paletteTheme } from '../internal/palette.styles';
import type { ChartPaletteProps } from '../internal/palette.styles';
import { styles as localStyles } from './area-chart.styles';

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

export interface AreaChartProps
  extends
    ChartAccessibilityProps,
    ChartFormattingProps,
    ChartPaletteProps,
    ResponsiveChartSizeProps {
  series: readonly ChartSeries[];
  /** Plot height in px. Default 280. */
  height?: number;
  /** Interpolation between points. Default `'curved'`. */
  curve?: CurveType;
  /** Fill treatment for the bands, stacked or not. Default `'gradient'`. */
  fill?: AreaFill;
  /**
   * Opacity of the fill, from 0 to 1. A number sets the `'opaque'` fill
   * and the top of the `'gradient'` fill. A `[top, bottom]` pair sets both
   * ends of the gradient. The `'solid'` fill ignores it. Default: 0.15 for
   * `'opaque'`, `[0.35, 0]` for `'gradient'`.
   */
  fillOpacity?: number | readonly [top: number, bottom: number];
  /**
   * Stack series on top of one another instead of overlaying them. All
   * series must share the same x values, aligned by index. A null value in
   * any series creates a gap across the whole stack. Default false.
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
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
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
  const height = props.height ?? 280;
  const [ref, width] = useMeasuredWidth<HTMLDivElement>({
    width: props.width,
    initialWidth: props.initialWidth,
  });
  const fallbackLabel = chartAriaLabel(undefined, props.series);
  const accessibility = useChartAccessibility({
    label: props.label,
    fallbackLabel,
    showLabel: props.showLabel,
    description: props.description,
    describedBy: props['aria-describedby'],
    accessibleData: props.accessibleData,
    generatedData: [
      seriesAccessibleData,
      props.series,
      props.label ?? fallbackLabel,
      props.formatters,
      props.labels,
    ],
  });
  return (
    <div
      ref={ref}
      {...stylex.props(
        styles.container,
        styles.containerHeight(height),
        paletteTheme(props.palette, props.series.length),
        props.sx,
      )}
    >
      {accessibility.hasVisibleTitle && (
        <div id={accessibility.titleId} {...stylex.props(styles.title)}>
          {props.label}
        </div>
      )}
      {width > 0 && (
        <AreaChartInner
          width={width}
          {...props}
          ariaLabel={accessibility.ariaLabel}
          labelledById={accessibility.labelledById}
          describedById={accessibility.describedById}
        />
      )}
      {accessibility.content}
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
  fillOpacity,
  stacked = false,
  showXAxis = true,
  showYAxis = true,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  animate = true,
  maxPoints,
  yDomain,
  ariaLabel,
  labelledById,
  describedById,
  formatters,
  labels,
}: AreaChartProps & {
  width: number;
  ariaLabel?: string;
  labelledById?: string;
  describedById?: string;
}) {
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
    formatters,
    chartName: 'AreaChart',
  });
  const [hoverIndex, handlers] = useHoverIndex(cart.snap);

  // Gradient defs need document-unique ids — multiple charts share a page.
  // useId's colons are stripped: they terminate a `url(#…)` fragment early.
  const gradientId = useId().replace(/:/g, '');
  const clipId = useId().replace(/:/g, '');

  // Fill + top-edge `d` per series. Keyed on cartesian state, curve, and
  // stacking so hover re-renders reuse the strings.
  const geom = useMemo(() => {
    const plot = cart.plot;
    if (stacked) {
      const spans = stackSpans(cart.columns.map((col) => col.ys));
      return cart.columns.map((col, s) => {
        const top: PathPoint[] = col.xs.map((x, i) =>
          col.ys[i] === null ? null : { x: cart.xScale(x), y: cart.yScale(spans[s][i][1]) },
        );
        const base: PathPoint[] = col.xs.map((x, i) =>
          col.ys[i] === null ? null : { x: cart.xScale(x), y: cart.yScale(spans[s][i][0]) },
        );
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

  // Dot sits on the band's visible top edge; the row shows the own value.
  const hover = useChartHover(cart, series, hoverIndex, stacked, formatters);
  const legendSeries = useMemo(
    () =>
      series.map((item, index) => ({
        ...item,
        label: formatChartCategory(item.label ?? item.id, formatters, {
          location: 'legend',
          seriesId: item.id,
          index,
        }),
      })),
    [series, formatters],
  );

  // With a visible title the svg is named by reference — announcing the
  // same string via aria-label as well would read the title twice.
  const plot = cart.plot;
  const colorSlots = series.map((item, index) => resolveColorSlot(item, index));
  const gradientSlots = Array.from(new Set(colorSlots));
  const [topOpacity, bottomOpacity] =
    typeof fillOpacity === 'number' ? [fillOpacity, undefined] : (fillOpacity ?? []);

  return (
    <>
      <PlotFrame>
        <svg
          role="img"
          aria-label={ariaLabel}
          aria-labelledby={labelledById}
          aria-describedby={describedById}
          viewBox={`0 0 ${width} ${height}`}
          height={height}
          {...stylex.props(styles.svg)}
          {...(showTooltip ? handlers : {})}
        >
          {showGrid && <Grid plot={plot} ticks={cart.yTicks} />}
          {showXAxis && <XAxis plot={plot} ticks={cart.xTicks} width={width} />}
          {showYAxis && <YAxis plot={plot} ticks={cart.yTicks} />}

          <defs>
            {series.map((s, i) => (
              <clipPath key={s.id} id={`${clipId}-s${i}`}>
                <rect
                  x={plot.left}
                  y={plot.top}
                  width={plot.width}
                  height={plot.height}
                  {...stylex.props(
                    animate && styles.cartesianRevealEnter,
                    animate && styles.enterDelay(Math.min(i * 45, 180)),
                  )}
                />
              </clipPath>
            ))}
            {fill === 'gradient' && (
              <>
                {gradientSlots.map((slot) => (
                  <linearGradient
                    key={slot}
                    id={`${gradientId}-s${slot}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0"
                      {...stylex.props(
                        stopSlot(slot),
                        styles.gradientStopTop,
                        topOpacity != null && localStyles.stopOpacity(topOpacity),
                      )}
                    />
                    <stop
                      offset="1"
                      {...stylex.props(
                        stopSlot(slot),
                        styles.gradientStopBottom,
                        bottomOpacity != null && localStyles.stopOpacity(bottomOpacity),
                      )}
                    />
                  </linearGradient>
                ))}
              </>
            )}
          </defs>

          {/* Series in index order: earlier series paint below later ones. */}
          <g aria-hidden="true">
            {series.map((s, i) => (
              <g key={s.id} clipPath={`url(#${clipId}-s${i})`}>
                {fill === 'gradient' ? (
                  <path
                    d={geom[i].fill}
                    fill={`url(#${gradientId}-s${colorSlots[i]})`}
                    {...stylex.props(styles.areaNoStroke)}
                  />
                ) : (
                  <path
                    d={geom[i].fill}
                    {...stylex.props(
                      fill === 'solid' ? lightSlot(colorSlots[i]) : fillSlot(colorSlots[i]),
                      fill === 'solid' ? styles.areaNoStroke : styles.areaFill,
                      fill === 'opaque' &&
                        topOpacity != null &&
                        localStyles.fillOpacity(topOpacity),
                    )}
                  />
                )}
                <path d={geom[i].line} {...stylex.props(styles.line, strokeSlot(colorSlots[i]))} />
              </g>
            ))}
          </g>

          {showTooltip && hover && <HoverMarks hover={hover} plot={plot} />}
        </svg>

        {showTooltip && hover && <HoverTooltip hover={hover} plot={plot} containerWidth={width} />}
      </PlotFrame>
      {showLegend && <Legend series={legendSeries} label={labels?.legend} />}
    </>
  );
}
