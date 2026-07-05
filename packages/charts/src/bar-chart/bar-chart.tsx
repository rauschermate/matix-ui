'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { bandScale } from '../core/band-scale';
import type { BandScale } from '../core/band-scale';
import { linearScale } from '../core/linear-scale';
import { nice, ticks } from '../core/ticks';
import { stackSpans, stackExtent } from '../core/stack';
import { barPath } from '../core/path';
import { formatTickValue, formatValue } from '../core/format';
import type { ChartSeries } from '../core/types';
import { plotRect } from '../internal/layout';
import type { PlotRect } from '../internal/layout';
import { XAxis, YAxis, Grid } from '../internal/axes';
import type { TickLabel } from '../internal/axes';
import { useMeasuredWidth } from '../internal/use-measure';
import { useHoverIndex } from '../internal/use-hover-index';
import { Tooltip } from '../internal/tooltip';
import type { TooltipRow } from '../internal/tooltip';
import { Legend } from '../internal/legend';
import {
  fillSlot,
  lightSlot,
  SERIES_COUNT,
  stopLightSlot,
  stopSlot,
  strokeSlot,
  styles,
} from '../internal/chart.styles';
import { chartAriaLabel } from '../internal/hover';
import { styles as localStyles } from './bar-chart.styles';

// ── Types ──────────────────────────────────────────────────────────

/** One bar series — values align index-by-index with `categories`. */
export interface BarSeries {
  id: string;
  label?: string;
  data: readonly (number | null)[];
}

/**
 * How each bar is painted.
 * - `'solid'` — the series color, no border.
 * - `'light'` — series-color border, one-shade-lighter opaque fill.
 * - `'gradient'` — series-color border; subtle opaque diagonal gradient
 *   from the series color toward one shade lighter.
 */
export type BarFill = 'solid' | 'light' | 'gradient';

export interface BarChartProps {
  categories: readonly string[];
  series: readonly BarSeries[];
  /** Bar paint treatment. Default `'solid'`. */
  fill?: BarFill;
  /** SVG height in px. Width is measured from the container. Default 280. */
  height?: number;
  /** Stack series per category instead of grouping them side by side. */
  stacked?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
  /** Bars grow from the zero baseline, staggered by category. Default true. */
  animate?: boolean;
  /** Override the computed y extent. */
  yDomain?: readonly [number, number];
  /** Accessible name. Defaults to the joined series labels. */
  label?: string;
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

interface BarMark {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  seriesIndex: number;
  categoryIndex: number;
  /** Signed source value — drives rounding end and enter-animation direction. */
  value: number;
  radius: number;
}

interface BarChartInnerProps {
  width: number;
  height: number;
  categories: readonly string[];
  series: readonly BarSeries[];
  fill: BarFill;
  stacked: boolean;
  showXAxis: boolean;
  showYAxis: boolean;
  showGrid: boolean;
  showTooltip: boolean;
  showLegend: boolean;
  animate: boolean;
  yDomain?: readonly [number, number];
  /** Accessible name — omitted when the svg is named by `labelledById`. */
  ariaLabel?: string;
  /** Id of the visible title element naming the svg (showLabel mode). */
  labelledById?: string;
}

// ── Component ──────────────────────────────────────────────────────

/**
 * Grouped or stacked bar chart over discrete categories. Width is measured
 * from the container (responsive); height is fixed. Bars grow from the
 * zero baseline on mount unless `animate` is disabled.
 */
export function BarChart({
  categories,
  series,
  height = 280,
  fill = 'solid',
  stacked = false,
  showXAxis = true,
  showYAxis = true,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  animate = true,
  yDomain,
  label,
  showLabel = false,
  sx,
}: BarChartProps) {
  const [ref, width] = useMeasuredWidth<HTMLDivElement>();
  // With a visible title the svg is named by reference — announcing the
  // same string via aria-label as well would read the title twice.
  const titleId = useId();
  const hasTitle = Boolean(showLabel && label);

  return (
    <div ref={ref} {...stylex.props(styles.container, sx)}>
      {hasTitle && (
        <div id={titleId} {...stylex.props(styles.title)}>
          {label}
        </div>
      )}
      {width > 0 && (
        <BarChartInner
          width={width}
          height={height}
          categories={categories}
          series={series}
          fill={fill}
          stacked={stacked}
          showXAxis={showXAxis}
          showYAxis={showYAxis}
          showGrid={showGrid}
          showTooltip={showTooltip}
          showLegend={showLegend}
          animate={animate}
          yDomain={yDomain}
          ariaLabel={hasTitle ? undefined : chartAriaLabel(label, series)}
          labelledById={hasTitle ? titleId : undefined}
        />
      )}
    </div>
  );
}

function BarChartInner({
  width,
  height,
  categories,
  series,
  fill,
  stacked,
  showXAxis,
  showYAxis,
  showGrid,
  showTooltip,
  showLegend,
  animate,
  yDomain,
  ariaLabel,
  labelledById,
}: BarChartInnerProps) {
  const { plot, xBand, yTicks, xTicks, bars, snap } = useMemo(
    () =>
      computeLayout({ width, height, categories, series, stacked, showXAxis, showYAxis, yDomain }),
    [width, height, categories, series, stacked, showXAxis, showYAxis, yDomain],
  );

  const [hoverIndex, hoverHandlers] = useHoverIndex(snap);

  // Gradient defs need document-unique ids — multiple charts share a page.
  // useId's colons are stripped: they terminate a `url(#…)` fragment early.
  const gradientId = useId().replace(/:/g, '');

  // Legend only reads `id`/`label` but is typed for the continuous-x
  // ChartSeries shape shared with line/area — adapt locally rather than
  // widen the shared component's type for a field it never uses.
  const legendSeries: ChartSeries[] = series.map((s) => ({ id: s.id, label: s.label, data: [] }));

  const tooltipRows: TooltipRow[] = [];
  if (hoverIndex != null) {
    for (let s = 0; s < series.length; s++) {
      const v = series[s].data[hoverIndex];
      if (v != null) {
        tooltipRows.push({
          seriesIndex: s,
          label: series[s].label ?? series[s].id,
          value: formatValue(v),
        });
      }
    }
  }

  return (
    <>
      <svg
        role="img"
        aria-label={ariaLabel}
        aria-labelledby={labelledById}
        viewBox={`0 0 ${width} ${height}`}
        height={height}
        {...stylex.props(styles.svg)}
        {...(showTooltip ? hoverHandlers : {})}
      >
        {showGrid && <Grid plot={plot} ticks={yTicks} />}
        {showXAxis && <XAxis plot={plot} ticks={xTicks} />}
        {showYAxis && <YAxis plot={plot} ticks={yTicks} />}
        {showTooltip && hoverIndex != null && (
          <rect
            aria-hidden="true"
            x={xBand(hoverIndex) - (xBand.step - xBand.bandwidth) / 2}
            y={plot.top}
            width={xBand.step}
            height={plot.height}
            {...stylex.props(localStyles.hoverColumn)}
          />
        )}
        {fill === 'gradient' && (
          <defs>
            {Array.from({ length: Math.min(series.length, SERIES_COUNT) }, (_, slot) => (
              <linearGradient key={slot} id={`${gradientId}-s${slot}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" {...stylex.props(stopSlot(slot))} />
                <stop offset="1" {...stylex.props(stopLightSlot(slot))} />
              </linearGradient>
            ))}
          </defs>
        )}
        <g aria-hidden="true">
          {bars.map((bar) => (
            <path
              key={bar.key}
              d={barPath(
                bar.x,
                bar.y,
                bar.width,
                bar.height,
                bar.radius,
                bar.value >= 0 ? 'top' : 'bottom',
              )}
              fill={
                fill === 'gradient'
                  ? `url(#${gradientId}-s${bar.seriesIndex % SERIES_COUNT})`
                  : undefined
              }
              {...stylex.props(
                styles.bar,
                fill === 'solid' && fillSlot(bar.seriesIndex),
                fill === 'light' && lightSlot(bar.seriesIndex),
                fill !== 'solid' && strokeSlot(bar.seriesIndex),
                fill !== 'solid' && styles.barOutlined,
                animate && styles.barEnter,
                animate && bar.value < 0 && styles.barEnterFromTop,
                animate && styles.enterDelay(Math.min(bar.categoryIndex * 15, 300)),
              )}
            />
          ))}
        </g>
      </svg>
      {showTooltip && hoverIndex != null && tooltipRows.length > 0 && (
        <Tooltip
          x={xBand(hoverIndex) + xBand.bandwidth / 2}
          y={plot.top + 8}
          containerWidth={width}
          title={categories[hoverIndex]}
          rows={tooltipRows}
        />
      )}
      {showLegend && <Legend series={legendSeries} />}
    </>
  );
}

// ── Layout ─────────────────────────────────────────────────────────

interface LayoutOptions {
  width: number;
  height: number;
  categories: readonly string[];
  series: readonly BarSeries[];
  stacked: boolean;
  showXAxis: boolean;
  showYAxis: boolean;
  yDomain?: readonly [number, number];
}

interface LayoutState {
  plot: PlotRect;
  xBand: BandScale;
  yTicks: TickLabel[];
  xTicks: TickLabel[];
  bars: BarMark[];
  snap: (svgX: number) => number;
}

function computeLayout(options: LayoutOptions): LayoutState {
  const { width, height, categories, series, stacked, showXAxis, showYAxis, yDomain } = options;
  const n = categories.length;
  const seriesYs = series.map((s) => s.data);

  let y0: number;
  let y1: number;
  if (yDomain) {
    [y0, y1] = yDomain;
  } else {
    [y0, y1] = stacked ? stackExtent(stackSpans(seriesYs)) : groupedExtent(seriesYs);
    if (y0 > 0) y0 = 0;
    if (y1 < 0) y1 = 0;
  }

  const yTickCount = Math.max(3, Math.min(8, Math.floor(height / 45)));
  const [ny0, ny1] = nice(y0, y1, yTickCount);
  const yTickValues = ticks(ny0, ny1, yTickCount);
  const yTickLabels = yTickValues.map(formatTickValue);

  const plot = plotRect({ width, height, showXAxis, showYAxis, yTickLabels });
  const yScale = linearScale([ny0, ny1], [plot.top + plot.height, plot.top]);
  const xBand = bandScale(n, [plot.left, plot.left + plot.width]);
  const zeroY = yScale(0);

  const yTicks: TickLabel[] = yTickValues.map((v, i) => ({
    position: yScale(v),
    label: yTickLabels[i],
  }));
  const xTicks: TickLabel[] = categories.map((c, i) => ({
    position: xBand(i) + xBand.bandwidth / 2,
    label: c,
  }));

  const rawBars: BarMark[] = stacked
    ? stackedBars(series, seriesYs, xBand, yScale)
    : groupedBars(series, seriesYs, xBand, yScale, zeroY);

  // Bars grow toward the zero baseline, but a caller-supplied yDomain can
  // put zero — or the value itself — outside the plot, and nothing clips
  // the SVG. Clamp every mark to the plot rect (area charts clamp their
  // baseline the same way); a clipped value end loses its rounded cap.
  const plotBottom = plot.top + plot.height;
  const bars: BarMark[] = [];
  for (const bar of rawBars) {
    const top = Math.max(bar.y, plot.top);
    const bottom = Math.min(bar.y + bar.height, plotBottom);
    if (bottom - top <= 0) continue;
    const valueEndClipped = bar.value > 0 ? top !== bar.y : bottom !== bar.y + bar.height;
    bars.push({
      ...bar,
      y: top,
      height: bottom - top,
      radius: valueEndClipped ? 0 : bar.radius,
    });
  }

  // xBand.invert propagates NaN (Math.min/Math.max short-circuit on NaN
  // instead of clamping); guard so an unresolvable pointer position falls
  // back to the first category instead of breaking downstream geometry.
  const snap = (svgX: number) => (Number.isNaN(svgX) ? 0 : xBand.invert(svgX));

  return { plot, xBand, yTicks, xTicks, bars, snap };
}

/** Grouped-mode y extent: min/max across all series, always including 0. */
function groupedExtent(seriesYs: readonly (readonly (number | null)[])[]): [number, number] {
  let min = 0;
  let max = 0;
  for (const ys of seriesYs) {
    for (const v of ys) {
      if (v == null) continue;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  return [min, max];
}

function groupedBars(
  series: readonly BarSeries[],
  seriesYs: readonly (readonly (number | null)[])[],
  xBand: BandScale,
  yScale: (value: number) => number,
  zeroY: number,
): BarMark[] {
  const nSeries = series.length;
  const gap = 2;
  const slotWidth =
    nSeries > 0 ? Math.max(1, (xBand.bandwidth - (nSeries - 1) * gap) / nSeries) : 0;
  const bars: BarMark[] = [];

  for (let i = 0; i < xBand.count; i++) {
    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null || v === 0) continue;
      const y = yScale(Math.max(v, 0));
      const h = Math.abs(yScale(v) - zeroY);
      if (h <= 0) continue;
      bars.push({
        key: `${series[s].id}-${i}`,
        x: xBand(i) + s * (slotWidth + gap),
        y,
        width: slotWidth,
        height: h,
        seriesIndex: s,
        categoryIndex: i,
        value: v,
        radius: 3,
      });
    }
  }
  return bars;
}

function stackedBars(
  series: readonly BarSeries[],
  seriesYs: readonly (readonly (number | null)[])[],
  xBand: BandScale,
  yScale: (value: number) => number,
): BarMark[] {
  const nSeries = series.length;
  const spans = stackSpans(seriesYs);
  const bars: BarMark[] = [];

  for (let i = 0; i < xBand.count; i++) {
    // Only the segment furthest from zero on each side gets a rounded end.
    let lastPositive = -1;
    let lastNegative = -1;
    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null) continue;
      if (v > 0) lastPositive = s;
      else if (v < 0) lastNegative = s;
    }

    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null || v === 0) continue;
      const [start, end] = spans[s][i];
      const y = yScale(Math.max(start, end));
      let h = yScale(Math.min(start, end)) - y;
      if (h <= 0) continue;
      // 1px surface gap between stacked segments — shrinks every segment
      // from its zero-ward edge, including the innermost one against the
      // baseline. That gives a barely-visible baseline inset in exchange
      // for not having to special-case the innermost segment; visually
      // equivalent to gapping only the shared inner edges.
      if (h > 2) h -= 1;
      const isOutermost = v > 0 ? s === lastPositive : s === lastNegative;
      bars.push({
        key: `${series[s].id}-${i}`,
        x: xBand(i),
        y,
        width: xBand.bandwidth,
        height: h,
        seriesIndex: s,
        categoryIndex: i,
        value: v,
        radius: isOutermost ? 3 : 0,
      });
    }
  }
  return bars;
}
