'use client';

import { useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import { bisectNearest } from '../core/data';
import {
  formatChartCategory,
  formatChartValue,
  formatChartX,
  formatTimeValue,
  formatValue,
} from '../core/format';
import { stackSpans } from '../core/stack';
import type { ChartFormatters, ChartSeries } from '../core/types';
import { fillSlot, resolveColorSlot, styles } from './chart.styles';
import type { PlotRect } from './layout';
import { Tooltip } from './tooltip';
import type { TooltipRow } from './tooltip';
import type { CartesianState } from './use-cartesian';

export interface ChartHover {
  /** Crosshair x in SVG space. */
  x: number;
  rows: TooltipRow[];
  dots: Array<{ x: number; y: number; index: number; colorIndex: number }>;
  title: string;
}

/**
 * Hover state shared by the continuous-x charts: nearest sampled point per
 * series, tooltip rows (always a series' own value), and dot positions.
 * `stacked` moves each dot to its band's visible top edge.
 */
export function useChartHover(
  cart: CartesianState,
  series: readonly ChartSeries[],
  hoverIndex: number | null,
  stacked = false,
  formatters?: ChartFormatters,
): ChartHover | null {
  return useMemo(() => {
    if (hoverIndex == null || cart.columns.length === 0) return null;
    const primary = cart.columns[0];
    if (hoverIndex < 0 || hoverIndex >= primary.xs.length) return null;
    const targetX = primary.xs[hoverIndex];
    const spans = stacked ? stackSpans(cart.columns.map((col) => col.ys)) : null;
    const dots: Array<{ x: number; y: number; index: number; colorIndex: number }> = [];
    const rows: TooltipRow[] = [];
    cart.columns.forEach((col, i) => {
      const idx = bisectNearest(col.xs, targetX);
      if (idx < 0) return;
      const y = col.ys[idx];
      if (y === null) return;
      const markY = spans ? cart.yScale(spans[i][idx][1]) : cart.yScale(y);
      const colorIndex = resolveColorSlot(series[i], i);
      dots.push({ x: cart.xScale(col.xs[idx]), y: markY, index: i, colorIndex });
      rows.push({
        seriesIndex: i,
        colorIndex,
        label: formatChartCategory(series[i].label ?? series[i].id, formatters, {
          location: 'tooltip',
          seriesId: series[i].id,
          index: i,
        }),
        value: formatChartValue(y, formatters, {
          location: 'tooltip',
          seriesId: series[i].id,
          index: idx,
        }),
      });
    });
    const title = cart.categories
      ? formatChartCategory(cart.categories[targetX] ?? '', formatters, {
          location: 'tooltip',
          axis: 'x',
          index: targetX,
        })
      : formatChartX(
          cart.isTime ? new Date(targetX) : targetX,
          formatters,
          { location: 'tooltip', axis: 'x', index: hoverIndex },
          (value) =>
            cart.isTime && cart.timeUnit
              ? formatTimeValue(value instanceof Date ? value.getTime() : value, cart.timeUnit)
              : formatValue(Number(value)),
        );
    return { x: cart.xScale(targetX), rows, dots, title };
  }, [hoverIndex, cart, series, stacked, formatters]);
}

/** Crosshair line + per-series dots. Render inside the chart `<svg>`. */
export function HoverMarks({ hover, plot }: { hover: ChartHover; plot: PlotRect }) {
  return (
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
          {...stylex.props(fillSlot(dot.colorIndex), styles.crosshairDot)}
        />
      ))}
    </g>
  );
}

/** Positioned tooltip for a hover state. Render after the chart `<svg>`. */
export function HoverTooltip({
  hover,
  plot,
  containerWidth,
}: {
  hover: ChartHover;
  plot: PlotRect;
  containerWidth: number;
}) {
  return (
    <Tooltip
      x={hover.x}
      y={plot.top + 8}
      containerWidth={containerWidth}
      title={hover.title}
      rows={hover.rows}
    />
  );
}

/** Accessible-name fallback shared by every chart: joined series labels. */
export function chartAriaLabel(
  label: string | undefined,
  series: readonly { id: string; label?: string }[],
): string {
  return label ?? series.map((s) => s.label ?? s.id).join(', ');
}
