'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { linePath } from '../core/path';
import type { CurveType } from '../core/path';
import { formatChartCategory } from '../core/format';
import type {
  ChartAccessibilityProps,
  ChartFormattingProps,
  ChartSeries,
  PathPoint,
  ResponsiveChartSizeProps,
} from '../core/types';
import { seriesAccessibleData, useChartAccessibility } from '../internal/accessibility';
import { Grid, XAxis, YAxis } from '../internal/axes';
import { resolveColorSlot, strokeSlot, styles } from '../internal/chart.styles';
import { chartAriaLabel, HoverMarks, HoverTooltip, useChartHover } from '../internal/hover';
import { Legend } from '../internal/legend';
import { PlotFrame } from '../internal/plot-frame';
import { useCartesian } from '../internal/use-cartesian';
import { useHoverIndex } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';
import { paletteTheme } from '../internal/palette.styles';
import type { ChartPaletteProps } from '../internal/palette.styles';

export interface LineChartProps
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
 * Colors follow input order by default. Set a series `colorIndex` to preserve
 * its palette slot across reordering; legends, marks, and tooltips stay aligned.
 */
export function LineChart(props: LineChartProps) {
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
        <LineChartInner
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
  ariaLabel,
  labelledById,
  describedById,
  formatters,
  labels,
}: LineChartProps & {
  width: number;
  ariaLabel?: string;
  labelledById?: string;
  describedById?: string;
}) {
  const cart = useCartesian({
    series,
    width,
    height,
    showXAxis,
    showYAxis,
    maxPoints,
    yDomain,
    formatters,
    chartName: 'LineChart',
  });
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

  const hover = useChartHover(cart, series, hoverIndex, false, formatters);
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

  const plot = cart.plot;
  const clipId = useId().replace(/:/g, '');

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
          </defs>
          {showGrid && <Grid plot={plot} ticks={cart.yTicks} />}
          {showXAxis && <XAxis plot={plot} ticks={cart.xTicks} width={width} />}
          {showYAxis && <YAxis plot={plot} ticks={cart.yTicks} />}

          <g aria-hidden="true">
            {series.map((s, i) => (
              <g key={s.id} clipPath={`url(#${clipId}-s${i})`}>
                <path
                  d={linePaths[i]}
                  {...stylex.props(styles.line, strokeSlot(resolveColorSlot(s, i)))}
                />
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
