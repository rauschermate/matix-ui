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
import { formatChartCategory, formatChartValue, formatTickValue } from '../core/format';
import type {
  ChartAccessibilityProps,
  ChartLabels,
  ChartFill,
  ChartFormatters,
  ChartFormattingProps,
  ChartSeries,
  ResponsiveChartSizeProps,
} from '../core/types';
import { matrixAccessibleData, useChartAccessibility } from '../internal/accessibility';
import { estimateTextWidth, plotRect } from '../internal/layout';
import type { PlotRect } from '../internal/layout';
import { XAxis, YAxis, Grid } from '../internal/axes';
import type { TickLabel } from '../internal/axes';
import { useMeasuredWidth } from '../internal/use-measure';
import { paletteTheme } from '../internal/palette.styles';
import type { ChartPaletteProps } from '../internal/palette.styles';
import { validateMatrixData } from '../internal/validation';
import { useHoverIndex } from '../internal/use-hover-index';
import { Tooltip } from '../internal/tooltip';
import type { TooltipRow } from '../internal/tooltip';
import { Legend } from '../internal/legend';
import { PlotFrame } from '../internal/plot-frame';
import {
  fillSlot,
  lightSlot,
  resolveColorSlot,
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
  /** Palette slot (0-7). Defaults to input order. */
  colorIndex?: number;
  data: readonly (number | null)[];
}

/**
 * How each bar is painted.
 * - `'solid'` — the series color, no border.
 * - `'light'` — series-color border, one-shade-lighter opaque fill.
 * - `'gradient'` — series-color border; subtle opaque diagonal gradient
 *   from the series color toward one shade lighter.
 */
export type BarFill = ChartFill;

export interface BarChartProps
  extends
    ChartAccessibilityProps,
    ChartFormattingProps,
    ChartPaletteProps,
    ResponsiveChartSizeProps {
  categories: readonly string[];
  series: readonly BarSeries[];
  /** Bar paint treatment. Default `'solid'`. */
  fill?: BarFill;
  /** SVG height in px. Width is measured from the container. Default 280. */
  height?: number;
  /** Stack series per category instead of grouping them side by side. */
  stacked?: boolean;
  /** Bars grow rightward from a left category axis instead of upward from a
   *  bottom one. Default `'vertical'`. */
  orientation?: 'vertical' | 'horizontal';
  showXAxis?: boolean;
  showYAxis?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
  /** Bars grow from the zero baseline, staggered by category. Default true. */
  animate?: boolean;
  /** Corner radius in px of the value end of each bar. Default 3. */
  barRadius?: number;
  /**
   * Largest bar thickness in px: the width of a vertical bar, the height
   * of a horizontal one. A thinner bar stays centred in its band. Default:
   * the bars fill the band.
   */
  maxBarSize?: number;
  /**
   * Write each value at the end of its bar. Stacked bars show the total
   * of the stack. The chart keeps space for the labels. Default false.
   */
  showValueLabels?: boolean;
  /** Override the computed value-axis extent (x when `orientation` is
   *  `'horizontal'`, y otherwise). */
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

interface BarShape {
  radius: number;
  maxBarSize: number;
}

interface BarChartInnerProps {
  width: number;
  height: number;
  categories: readonly string[];
  series: readonly BarSeries[];
  fill: BarFill;
  stacked: boolean;
  orientation: 'vertical' | 'horizontal';
  showXAxis: boolean;
  showYAxis: boolean;
  showGrid: boolean;
  showTooltip: boolean;
  showLegend: boolean;
  animate: boolean;
  barRadius: number;
  maxBarSize: number;
  showValueLabels: boolean;
  yDomain?: readonly [number, number];
  /** Accessible name — omitted when the svg is named by `labelledById`. */
  ariaLabel?: string;
  /** Id of the visible title element naming the svg (showLabel mode). */
  labelledById?: string;
  describedById?: string;
  formatters?: ChartFormatters;
  labels?: ChartLabels;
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
  width: controlledWidth,
  initialWidth,
  height = 280,
  fill = 'solid',
  stacked = false,
  orientation = 'vertical',
  showXAxis = true,
  showYAxis = true,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  animate = true,
  barRadius = 3,
  maxBarSize = Infinity,
  showValueLabels = false,
  yDomain,
  label,
  showLabel = false,
  description,
  'aria-describedby': describedBy,
  accessibleData,
  formatters,
  labels,
  palette,
  sx,
}: BarChartProps) {
  validateMatrixData('BarChart', categories, series);
  const [ref, width] = useMeasuredWidth<HTMLDivElement>({ width: controlledWidth, initialWidth });
  const fallbackLabel = chartAriaLabel(undefined, series);
  const accessibility = useChartAccessibility({
    label,
    fallbackLabel,
    showLabel,
    description,
    describedBy,
    accessibleData,
    generatedData: [
      matrixAccessibleData,
      'category',
      categories,
      series,
      label ?? fallbackLabel,
      formatters,
      labels,
    ],
  });

  return (
    <div
      ref={ref}
      {...stylex.props(
        styles.container,
        styles.containerHeight(height),
        paletteTheme(palette, series.length),
        sx,
      )}
    >
      {accessibility.hasVisibleTitle && (
        <div id={accessibility.titleId} {...stylex.props(styles.title)}>
          {label}
        </div>
      )}
      {width > 0 && (
        <BarChartInner
          labels={labels}
          width={width}
          height={height}
          categories={categories}
          series={series}
          fill={fill}
          stacked={stacked}
          orientation={orientation}
          showXAxis={showXAxis}
          showYAxis={showYAxis}
          showGrid={showGrid}
          showTooltip={showTooltip}
          showLegend={showLegend}
          animate={animate}
          barRadius={barRadius}
          maxBarSize={maxBarSize}
          showValueLabels={showValueLabels}
          yDomain={yDomain}
          ariaLabel={accessibility.ariaLabel}
          labelledById={accessibility.labelledById}
          describedById={accessibility.describedById}
          formatters={formatters}
        />
      )}
      {accessibility.content}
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
  orientation,
  showXAxis,
  showYAxis,
  showGrid,
  showTooltip,
  showLegend,
  animate,
  barRadius,
  maxBarSize,
  showValueLabels,
  yDomain,
  ariaLabel,
  labelledById,
  describedById,
  formatters,
  labels,
}: BarChartInnerProps) {
  const { plot, catBand, yTicks, xTicks, bars, valueLabels, snap } = useMemo(
    () =>
      computeLayout({
        width,
        height,
        categories,
        series,
        stacked,
        orientation,
        showXAxis,
        showYAxis,
        yDomain,
        formatters,
        shape: { radius: barRadius, maxBarSize },
        showValueLabels,
      }),
    [
      width,
      height,
      categories,
      series,
      stacked,
      orientation,
      showXAxis,
      showYAxis,
      yDomain,
      formatters,
      barRadius,
      maxBarSize,
      showValueLabels,
    ],
  );
  const horizontal = orientation === 'horizontal';

  const [hoverIndex, hoverHandlers] = useHoverIndex(snap, horizontal ? 'y' : 'x');

  // Gradient defs need document-unique ids — multiple charts share a page.
  // useId's colons are stripped: they terminate a `url(#…)` fragment early.
  const gradientId = useId().replace(/:/g, '');

  // Legend only reads `id`/`label` but is typed for the continuous-x
  // ChartSeries shape shared with line/area — adapt locally rather than
  // widen the shared component's type for a field it never uses.
  const legendSeries = useMemo<ChartSeries[]>(
    () =>
      series.map((s, index) => ({
        id: s.id,
        colorIndex: s.colorIndex,
        label: formatChartCategory(s.label ?? s.id, formatters, {
          location: 'legend',
          seriesId: s.id,
          index,
        }),
        data: [],
      })),
    [series, formatters],
  );

  const tooltipRows: TooltipRow[] = [];
  if (hoverIndex != null) {
    for (let s = 0; s < series.length; s++) {
      const v = series[s].data[hoverIndex];
      if (v != null && Number.isFinite(v)) {
        tooltipRows.push({
          seriesIndex: s,
          colorIndex: resolveColorSlot(series[s], s),
          label: formatChartCategory(series[s].label ?? series[s].id, formatters, {
            location: 'tooltip',
            seriesId: series[s].id,
            index: s,
          }),
          value: formatChartValue(v, formatters, {
            location: 'tooltip',
            seriesId: series[s].id,
            index: hoverIndex,
          }),
        });
      }
    }
  }
  const colorSlots = useMemo(
    () => series.map((item, index) => resolveColorSlot(item, index)),
    [series],
  );
  const gradientSlots = Array.from(new Set(colorSlots));

  // A stable element lets React skip all bars when only the hover index changes.
  const barMarks = useMemo(
    () => (
      <g aria-hidden="true">
        {bars.map((bar) => (
          <path
            key={bar.key}
            d={bar.d}
            fill={
              fill === 'gradient'
                ? `url(#${gradientId}-s${colorSlots[bar.seriesIndex]})`
                : undefined
            }
            {...stylex.props(
              styles.bar,
              fill === 'solid' && fillSlot(colorSlots[bar.seriesIndex]),
              fill === 'light' && lightSlot(colorSlots[bar.seriesIndex]),
              fill !== 'solid' && strokeSlot(colorSlots[bar.seriesIndex]),
              fill !== 'solid' && styles.barOutlined,
              animate && (horizontal ? styles.barEnterX : styles.barEnter),
              animate &&
                bar.value < 0 &&
                (horizontal ? styles.barEnterFromRight : styles.barEnterFromTop),
              animate && styles.enterDelay(Math.min(bar.categoryIndex * 15, 300)),
            )}
          />
        ))}
      </g>
    ),
    [bars, fill, animate, horizontal, gradientId, colorSlots],
  );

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
          {...(showTooltip ? hoverHandlers : {})}
        >
          {showGrid && (
            <Grid plot={plot} ticks={horizontal ? xTicks : yTicks} axis={horizontal ? 'x' : 'y'} />
          )}
          {showXAxis && <XAxis plot={plot} ticks={xTicks} width={width} />}
          {showYAxis && <YAxis plot={plot} ticks={yTicks} />}
          {showTooltip && hoverIndex != null && (
            <rect
              aria-hidden="true"
              x={
                horizontal
                  ? plot.left
                  : catBand(hoverIndex) - (catBand.step - catBand.bandwidth) / 2
              }
              y={
                horizontal ? catBand(hoverIndex) - (catBand.step - catBand.bandwidth) / 2 : plot.top
              }
              width={horizontal ? plot.width : catBand.step}
              height={horizontal ? catBand.step : plot.height}
              {...stylex.props(localStyles.hoverColumn)}
            />
          )}
          {fill === 'gradient' && (
            <defs>
              {gradientSlots.map((slot) => (
                <linearGradient
                  key={slot}
                  id={`${gradientId}-s${slot}`}
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="1"
                >
                  <stop offset="0" {...stylex.props(stopSlot(slot))} />
                  <stop offset="1" {...stylex.props(stopLightSlot(slot))} />
                </linearGradient>
              ))}
            </defs>
          )}
          {barMarks}
          {valueLabels.size > 0 && (
            <g aria-hidden="true">
              {bars.map((bar) => {
                const label = valueLabels.get(bar.key);
                if (!label) return null;
                const end = bar.value > 0;
                return (
                  <text
                    key={bar.key}
                    x={
                      horizontal
                        ? end
                          ? bar.x + bar.width + LABEL_GAP
                          : bar.x - LABEL_GAP
                        : bar.x + bar.width / 2
                    }
                    y={
                      horizontal
                        ? bar.y + bar.height / 2
                        : end
                          ? bar.y - LABEL_GAP
                          : bar.y + bar.height + LABEL_GAP
                    }
                    dy={horizontal ? '0.32em' : end ? undefined : '0.71em'}
                    textAnchor={horizontal ? (end ? 'start' : 'end') : 'middle'}
                    {...stylex.props(
                      localStyles.valueLabel,
                      animate && styles.fadeEnter,
                      animate && styles.enterDelay(Math.min(bar.categoryIndex * 15, 300) + 250),
                    )}
                  >
                    {label[0]}
                  </text>
                );
              })}
            </g>
          )}
        </svg>
        {showTooltip && hoverIndex != null && tooltipRows.length > 0 && (
          <Tooltip
            x={horizontal ? plot.left + 8 : catBand(hoverIndex) + catBand.bandwidth / 2}
            y={horizontal ? catBand(hoverIndex) + catBand.bandwidth / 2 : plot.top + 8}
            containerWidth={width}
            title={formatChartCategory(categories[hoverIndex], formatters, {
              location: 'tooltip',
              index: hoverIndex,
            })}
            rows={tooltipRows}
          />
        )}
      </PlotFrame>
      {showLegend && <Legend series={legendSeries} label={labels?.legend} />}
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
  orientation: 'vertical' | 'horizontal';
  showXAxis: boolean;
  showYAxis: boolean;
  yDomain?: readonly [number, number];
  formatters?: ChartFormatters;
  shape: BarShape;
  showValueLabels: boolean;
}

interface LayoutState {
  plot: PlotRect;
  /** Category band scale — the x axis when vertical, the y axis when
   *  horizontal. Shared by the hover column/row and tooltip anchor. */
  catBand: BandScale;
  yTicks: TickLabel[];
  xTicks: TickLabel[];
  bars: (BarMark & { d: string })[];
  /** Label text and value per bar key, for the bars that carry a label. */
  valueLabels: Map<string, [text: string, value: number]>;
  snap: (pixelPosition: number) => number;
}

// Space between a bar end and its value label, and the label line height.
const LABEL_GAP = 6;
const LABEL_HEIGHT = 12;

function computeLayout(options: LayoutOptions): LayoutState {
  const {
    width,
    height,
    categories,
    series,
    stacked,
    orientation,
    showXAxis,
    showYAxis,
    yDomain,
    formatters,
    shape,
    showValueLabels,
  } = options;
  const n = categories.length;
  const seriesYs = series.map((s) => s.data);
  const horizontal = orientation === 'horizontal';

  let v0: number;
  let v1: number;
  if (yDomain) {
    [v0, v1] = yDomain;
  } else {
    [v0, v1] = stacked ? stackExtent(stackSpans(seriesYs)) : groupedExtent(seriesYs);
    if (v0 > 0) v0 = 0;
    if (v1 < 0) v1 = 0;
  }

  // Value-axis tick count scales with that axis's own pixel length —
  // height for a vertical value axis, width for a horizontal one.
  const valueTickCount = Math.max(
    3,
    Math.min(8, Math.floor((horizontal ? width : height) / (horizontal ? 70 : 45))),
  );
  const [nv0, nv1] = nice(v0, v1, valueTickCount);
  const valueTickValues = ticks(nv0, nv1, valueTickCount);
  const valueTickLabels = valueTickValues.map((value) =>
    formatChartValue(
      value,
      formatters,
      { location: 'axis', axis: horizontal ? 'x' : 'y' },
      formatTickValue,
    ),
  );
  const categoryTickLabels = categories.map((category, index) =>
    formatChartCategory(category, formatters, {
      location: 'axis',
      axis: horizontal ? 'y' : 'x',
      index,
    }),
  );

  // The left margin fits whichever labels render there — value labels for
  // a vertical chart's YAxis, category labels for a horizontal chart's.
  const plot = plotRect({
    width,
    height,
    showXAxis,
    showYAxis,
    yTickLabels: horizontal ? categoryTickLabels : valueTickLabels,
  });

  const valueLabels = showValueLabels
    ? barLabels(series, seriesYs, n, stacked, formatters)
    : new Map<string, [string, number]>();
  // Value labels need room past the longest bar on each side. The value
  // range shrinks by that room, so the axis ticks stay true to the bars.
  let padEnd = 0;
  let padStart = 0;
  for (const [text, value] of valueLabels.values()) {
    const room = LABEL_GAP + (horizontal ? estimateTextWidth(text) : LABEL_HEIGHT);
    if (value > 0) padEnd = Math.max(padEnd, room);
    else padStart = Math.max(padStart, room);
  }

  let catBand: BandScale;
  let yTicks: TickLabel[];
  let xTicks: TickLabel[];
  let rawBars: BarMark[];
  let snap: (pixelPosition: number) => number;

  if (horizontal) {
    const yBand = bandScale(n, [plot.top, plot.top + plot.height]);
    const xScale = linearScale(
      [nv0, nv1],
      [plot.left + padStart, plot.left + Math.max(padStart, plot.width - padEnd)],
    );
    const zeroX = xScale(0);
    catBand = yBand;

    xTicks = valueTickValues.map((v, i) => ({ position: xScale(v), label: valueTickLabels[i] }));
    yTicks = categoryBandTicks(categoryTickLabels, yBand, 'vertical');

    rawBars = stacked
      ? stackedBarsHorizontal(series, seriesYs, yBand, xScale, shape)
      : groupedBarsHorizontal(series, seriesYs, yBand, xScale, zeroX, shape);

    // yBand.invert propagates NaN (Math.min/Math.max short-circuit on NaN
    // instead of clamping); guard so an unresolvable pointer position falls
    // back to the first category instead of breaking downstream geometry.
    snap = (svgY) => (Number.isNaN(svgY) ? 0 : yBand.invert(svgY));
  } else {
    const xBand = bandScale(n, [plot.left, plot.left + plot.width]);
    const yScale = linearScale(
      [nv0, nv1],
      [plot.top + Math.max(padEnd, plot.height - padStart), plot.top + padEnd],
    );
    const zeroY = yScale(0);
    catBand = xBand;

    yTicks = valueTickValues.map((v, i) => ({ position: yScale(v), label: valueTickLabels[i] }));
    xTicks = categoryBandTicks(categoryTickLabels, xBand, 'horizontal');

    rawBars = stacked
      ? stackedBars(series, seriesYs, xBand, yScale, shape)
      : groupedBars(series, seriesYs, xBand, yScale, zeroY, shape);

    snap = (svgX) => (Number.isNaN(svgX) ? 0 : xBand.invert(svgX));
  }

  // Bars grow toward the zero baseline, but a caller-supplied yDomain can
  // put zero — or the value itself — outside the plot, and nothing clips
  // the SVG. Clamp every mark to the plot rect (area charts clamp their
  // baseline the same way); a clipped value end loses its rounded cap.
  const bars = (
    horizontal ? clampHorizontalBars(rawBars, plot) : clampVerticalBars(rawBars, plot)
  ).map((bar) => ({
    ...bar,
    d: barPath(
      bar.x,
      bar.y,
      bar.width,
      bar.height,
      bar.radius,
      horizontal ? (bar.value >= 0 ? 'right' : 'left') : bar.value >= 0 ? 'top' : 'bottom',
    ),
  }));

  return { plot, catBand, yTicks, xTicks, bars, valueLabels, snap };
}

/**
 * Label text per bar key. Grouped bars label their own value. A stack
 * labels the total of each side on its outermost segment.
 */
function barLabels(
  series: readonly BarSeries[],
  seriesYs: readonly (readonly (number | null)[])[],
  count: number,
  stacked: boolean,
  formatters: ChartFormatters | undefined,
): Map<string, [string, number]> {
  const labels = new Map<string, [string, number]>();
  const add = (s: number, i: number, value: number) =>
    labels.set(`${series[s].id}-${i}`, [
      formatChartValue(value, formatters, {
        location: 'label',
        seriesId: stacked ? undefined : series[s].id,
        index: i,
      }),
      value,
    ]);
  for (let i = 0; i < count; i++) {
    // [positive, negative] stack totals and their outermost series.
    const totals = [0, 0];
    const outer = [-1, -1];
    for (let s = 0; s < series.length; s++) {
      const v = seriesYs[s][i];
      if (v == null || !Number.isFinite(v) || v === 0) continue;
      if (!stacked) add(s, i, v);
      const side = v > 0 ? 0 : 1;
      totals[side] += v;
      outer[side] = s;
    }
    if (stacked) for (const side of [0, 1]) if (outer[side] >= 0) add(outer[side], i, totals[side]);
  }
  return labels;
}

/** Bar thickness and its offset, so that a capped bar stays centred in `space`. */
function fitBar(space: number, maxBarSize: number): { size: number; offset: number } {
  const size = Math.min(space, maxBarSize);
  return { size, offset: (space - size) / 2 };
}

function categoryBandTicks(
  labels: readonly string[],
  band: BandScale,
  axis: 'horizontal' | 'vertical',
): TickLabel[] {
  let requiredSpace = axis === 'vertical' ? 18 : 24;
  if (axis === 'horizontal') {
    for (const label of labels) {
      requiredSpace = Math.max(requiredSpace, estimateTextWidth(label) + 8);
    }
  }
  const stride = Math.max(1, Math.ceil(requiredSpace / Math.max(1, band.step)));
  const labelWidth = Math.max(0, band.step * stride - 8);
  const result: TickLabel[] = [];
  for (let index = 0; index < labels.length; index += stride) {
    result.push({
      position: band(index) + band.bandwidth / 2,
      label: axis === 'horizontal' ? fitTickLabel(labels[index], labelWidth) : labels[index],
    });
  }
  return result;
}

function fitTickLabel(label: string, maxWidth: number): string {
  if (estimateTextWidth(label) <= maxWidth) return label;
  const charWidth = estimateTextWidth('0');
  const chars = Math.floor(maxWidth / charWidth) - 1;
  return chars <= 0 ? '…' : `${label.slice(0, chars)}…`;
}

function clampVerticalBars(rawBars: readonly BarMark[], plot: PlotRect): BarMark[] {
  const plotBottom = plot.top + plot.height;
  const bars: BarMark[] = [];
  for (const bar of rawBars) {
    const top = Math.max(bar.y, plot.top);
    const bottom = Math.min(bar.y + bar.height, plotBottom);
    if (bottom - top <= 0) continue;
    const valueEndClipped = bar.value > 0 ? top !== bar.y : bottom !== bar.y + bar.height;
    bars.push({ ...bar, y: top, height: bottom - top, radius: valueEndClipped ? 0 : bar.radius });
  }
  return bars;
}

function clampHorizontalBars(rawBars: readonly BarMark[], plot: PlotRect): BarMark[] {
  const plotRight = plot.left + plot.width;
  const bars: BarMark[] = [];
  for (const bar of rawBars) {
    const left = Math.max(bar.x, plot.left);
    const right = Math.min(bar.x + bar.width, plotRight);
    if (right - left <= 0) continue;
    const valueEndClipped = bar.value > 0 ? right !== bar.x + bar.width : left !== bar.x;
    bars.push({ ...bar, x: left, width: right - left, radius: valueEndClipped ? 0 : bar.radius });
  }
  return bars;
}

/** Grouped-mode value extent: min/max across all series, always including 0. */
function groupedExtent(seriesYs: readonly (readonly (number | null)[])[]): [number, number] {
  let min = 0;
  let max = 0;
  for (const ys of seriesYs) {
    for (const v of ys) {
      if (v == null || !Number.isFinite(v)) continue;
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
  shape: BarShape,
): BarMark[] {
  const nSeries = series.length;
  const gap = 2;
  const slotWidth =
    nSeries > 0
      ? Math.min(shape.maxBarSize, Math.max(1, (xBand.bandwidth - (nSeries - 1) * gap) / nSeries))
      : 0;
  const groupOffset = (xBand.bandwidth - nSeries * slotWidth - (nSeries - 1) * gap) / 2;
  const bars: BarMark[] = [];

  for (let i = 0; i < xBand.count; i++) {
    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null || !Number.isFinite(v) || v === 0) continue;
      const y = yScale(Math.max(v, 0));
      const h = Math.abs(yScale(v) - zeroY);
      if (h <= 0) continue;
      bars.push({
        key: `${series[s].id}-${i}`,
        x: xBand(i) + Math.max(0, groupOffset) + s * (slotWidth + gap),
        y,
        width: slotWidth,
        height: h,
        seriesIndex: s,
        categoryIndex: i,
        value: v,
        radius: shape.radius,
      });
    }
  }
  return bars;
}

function groupedBarsHorizontal(
  series: readonly BarSeries[],
  seriesYs: readonly (readonly (number | null)[])[],
  yBand: BandScale,
  xScale: (value: number) => number,
  zeroX: number,
  shape: BarShape,
): BarMark[] {
  const nSeries = series.length;
  const gap = 2;
  const slotHeight =
    nSeries > 0
      ? Math.min(shape.maxBarSize, Math.max(1, (yBand.bandwidth - (nSeries - 1) * gap) / nSeries))
      : 0;
  const groupOffset = (yBand.bandwidth - nSeries * slotHeight - (nSeries - 1) * gap) / 2;
  const bars: BarMark[] = [];

  for (let i = 0; i < yBand.count; i++) {
    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null || !Number.isFinite(v) || v === 0) continue;
      const x = xScale(Math.min(v, 0));
      const w = Math.abs(xScale(v) - zeroX);
      if (w <= 0) continue;
      bars.push({
        key: `${series[s].id}-${i}`,
        x,
        y: yBand(i) + Math.max(0, groupOffset) + s * (slotHeight + gap),
        width: w,
        height: slotHeight,
        seriesIndex: s,
        categoryIndex: i,
        value: v,
        radius: shape.radius,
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
  shape: BarShape,
): BarMark[] {
  const nSeries = series.length;
  const spans = stackSpans(seriesYs);
  const { size, offset } = fitBar(xBand.bandwidth, shape.maxBarSize);
  const bars: BarMark[] = [];

  for (let i = 0; i < xBand.count; i++) {
    // Only the segment furthest from zero on each side gets a rounded end.
    let lastPositive = -1;
    let lastNegative = -1;
    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null || !Number.isFinite(v)) continue;
      if (v > 0) lastPositive = s;
      else if (v < 0) lastNegative = s;
    }

    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null || !Number.isFinite(v) || v === 0) continue;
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
        x: xBand(i) + offset,
        y,
        width: size,
        height: h,
        seriesIndex: s,
        categoryIndex: i,
        value: v,
        radius: isOutermost ? shape.radius : 0,
      });
    }
  }
  return bars;
}

function stackedBarsHorizontal(
  series: readonly BarSeries[],
  seriesYs: readonly (readonly (number | null)[])[],
  yBand: BandScale,
  xScale: (value: number) => number,
  shape: BarShape,
): BarMark[] {
  const nSeries = series.length;
  const spans = stackSpans(seriesYs);
  const { size, offset } = fitBar(yBand.bandwidth, shape.maxBarSize);
  const bars: BarMark[] = [];

  for (let i = 0; i < yBand.count; i++) {
    // Only the segment furthest from zero on each side gets a rounded end.
    let lastPositive = -1;
    let lastNegative = -1;
    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null || !Number.isFinite(v)) continue;
      if (v > 0) lastPositive = s;
      else if (v < 0) lastNegative = s;
    }

    for (let s = 0; s < nSeries; s++) {
      const v = seriesYs[s][i];
      if (v == null || !Number.isFinite(v) || v === 0) continue;
      const [start, end] = spans[s][i];
      const x = xScale(Math.min(start, end));
      let w = xScale(Math.max(start, end)) - x;
      if (w <= 0) continue;
      // Mirrors stackedBars' 1px surface gap, shrunk from the same
      // zero-ward edge (see comment there).
      if (w > 2) w -= 1;
      const isOutermost = v > 0 ? s === lastPositive : s === lastNegative;
      bars.push({
        key: `${series[s].id}-${i}`,
        x,
        y: yBand(i) + offset,
        width: w,
        height: size,
        seriesIndex: s,
        categoryIndex: i,
        value: v,
        radius: isOutermost ? shape.radius : 0,
      });
    }
  }
  return bars;
}
