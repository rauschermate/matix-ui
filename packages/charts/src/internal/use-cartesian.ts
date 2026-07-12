'use client';

import { useMemo } from 'react';
import {
  bisectNearest,
  downsampleIndices,
  downsampleSharedIndices,
  hasDateX,
  seriesExtent,
  toColumnar,
} from '../core/data';
import type { ColumnarSeries } from '../core/data';
import { formatChartValue, formatChartX, formatTickValue, formatTimeTick } from '../core/format';
import { linearScale } from '../core/linear-scale';
import type { LinearScale } from '../core/linear-scale';
import { nice, ticks } from '../core/ticks';
import { timeTicks } from '../core/time';
import type { TimeTickUnit } from '../core/time';
import type { ChartFormatters, ChartSeries } from '../core/types';
import { plotRect } from './layout';
import type { PlotRect } from './layout';
import type { TickLabel } from './axes';
import { validateCartesianData } from './validation';

export interface CartesianOptions {
  series: readonly ChartSeries[];
  /** Total SVG width/height in px. */
  width: number;
  height: number;
  showXAxis: boolean;
  showYAxis: boolean;
  /**
   * Downsampling budget per series. Defaults to 2× the plot width — the
   * most points a line can visually resolve. Data beyond it goes through
   * LTTB automatically.
   */
  maxPoints?: number;
  /** Force the y domain (e.g. stacked extents). Otherwise data extent. */
  yDomain?: readonly [number, number];
  /** Anchor the y domain at zero (areas, bars). Default false. */
  includeZero?: boolean;
  /**
   * Downsample aligned series to one bounded union of per-series LTTB
   * candidates. Required for stacked rendering, where series must stay
   * index-aligned without discarding secondary-series features. Default false.
   */
  sharedSampling?: boolean;
  formatters?: ChartFormatters;
  chartName?: string;
}

export interface CartesianState {
  plot: PlotRect;
  /** Downsampled columnar series, index-aligned with `options.series`. */
  columns: ColumnarSeries[];
  xScale: LinearScale;
  yScale: LinearScale;
  xTicks: TickLabel[];
  yTicks: TickLabel[];
  isTime: boolean;
  /** Set when the x axis is time — drives tooltip title formatting. */
  timeUnit: TimeTickUnit | null;
  /** SVG-space pixel x → nearest sampled index in the primary series. */
  snap: (svgX: number) => number;
}

/**
 * Shared cartesian pipeline for continuous-x charts (line, area):
 * extents → nice y ticks → margin layout → downsample → scales → ticks.
 *
 * Extents come from the *full* data so axes stay truthful; LTTB then keeps
 * endpoints and extremes, so nothing visually escapes the domain.
 */
export function useCartesian(options: CartesianOptions): CartesianState {
  const {
    series,
    width,
    height,
    showXAxis,
    showYAxis,
    maxPoints,
    yDomain,
    includeZero,
    sharedSampling,
    formatters,
    chartName = 'CartesianChart',
  } = options;

  return useMemo(() => {
    validateCartesianData(chartName, series, Boolean(sharedSampling));
    const fullColumns = series.map((s) => toColumnar(s.data));
    const isTime = hasDateX(series);

    const xExtent = seriesExtent(fullColumns, 'x');
    let [y0, y1] = yDomain ?? seriesExtent(fullColumns, 'y');
    if (includeZero && !yDomain) {
      if (y0 > 0) y0 = 0;
      if (y1 < 0) y1 = 0;
    }
    const yTickCount = Math.max(3, Math.min(8, Math.floor(height / 45)));
    [y0, y1] = nice(y0, y1, yTickCount);
    const yTickValues = ticks(y0, y1, yTickCount);
    const yTickLabels = yTickValues.map((value) =>
      formatChartValue(value, formatters, { location: 'axis', axis: 'y' }, formatTickValue),
    );

    const plot = plotRect({ width, height, showXAxis, showYAxis, yTickLabels });

    const budget = maxPoints ?? Math.max(200, Math.round(plot.width * 2));
    const sharedIndices = sharedSampling
      ? downsampleSharedIndices(fullColumns, budget)
      : null;
    const sourceIndices = sharedIndices
      ? fullColumns.map(({ xs }) => sharedIndices.filter((i) => i < xs.length))
      : fullColumns.map(({ xs, ys }) => downsampleIndices(xs, ys, budget));
    const sharedGaps = sharedIndices
      ? new Set(
          sharedIndices.filter((index) => fullColumns.some(({ ys }) => ys[index] == null)),
        )
      : null;
    const columns = fullColumns.map(({ xs, ys }, s) => {
      const kept = sourceIndices[s];
      if (kept.length === xs.length && !sharedGaps) return fullColumns[s];
      const sampled: ColumnarSeries = { xs: [], ys: [] };
      for (const k of kept) {
        sampled.xs.push(xs[k]);
        sampled.ys.push(sharedGaps?.has(k) ? null : ys[k]);
      }
      return sampled;
    });

    const xScale = linearScale(xExtent, [plot.left, plot.left + plot.width]);
    const yScale = linearScale([y0, y1], [plot.top + plot.height, plot.top]);

    const xTickCount = Math.max(3, Math.min(10, Math.floor(plot.width / 80)));
    let xTicks: TickLabel[];
    let timeUnit: TimeTickUnit | null = null;
    if (isTime) {
      const t = timeTicks(xExtent[0], xExtent[1], xTickCount);
      timeUnit = t.unit;
      xTicks = t.values.map((v) => ({
        position: xScale(v),
        label: formatChartX(
          new Date(v),
          formatters,
          { location: 'axis', axis: 'x' },
          (value) => formatTimeTick(value instanceof Date ? value.getTime() : value, t.unit),
        ),
      }));
    } else {
      xTicks = xScale.ticks(xTickCount).map((v) => ({
        position: xScale(v),
        label: formatChartX(
          v,
          formatters,
          { location: 'axis', axis: 'x' },
          (value) => formatTickValue(Number(value)),
        ),
      }));
    }
    const yTicks: TickLabel[] = yTickValues.map((v, i) => ({
      position: yScale(v),
      label: yTickLabels[i],
    }));

    const primaryXs = columns.length > 0 ? columns[0].xs : [];
    const snap = (svgX: number) => bisectNearest(primaryXs, xScale.invert(svgX));

    return {
      plot,
      columns,
      xScale,
      yScale,
      xTicks,
      yTicks,
      isTime,
      timeUnit,
      snap,
    };
  }, [
    series,
    width,
    height,
    showXAxis,
    showYAxis,
    maxPoints,
    yDomain,
    includeZero,
    sharedSampling,
    formatters,
    chartName,
  ]);
}
