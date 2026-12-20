'use client';

import { useMemo, useState } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { nice } from '../core/ticks';
import { formatChartCategory, formatChartValue } from '../core/format';
import { polarToCartesian, TAU } from '../core/polar';
import type {
  ChartAccessibilityProps,
  ChartLabels,
  ChartFormatters,
  ChartFormattingProps,
  ChartSeries,
  ResponsiveChartSizeProps,
} from '../core/types';
import { matrixAccessibleData, useChartAccessibility } from '../internal/accessibility';
import { useMeasuredWidth } from '../internal/use-measure';
import { paletteTheme } from '../internal/palette.styles';
import type { ChartPaletteProps } from '../internal/palette.styles';
import { validateMatrixData } from '../internal/validation';
import { Tooltip } from '../internal/tooltip';
import type { TooltipRow } from '../internal/tooltip';
import { Legend } from '../internal/legend';
import { PlotFrame } from '../internal/plot-frame';
import { estimateTextWidth } from '../internal/layout';
import { fillSlot, resolveColorSlot, strokeSlot, styles } from '../internal/chart.styles';
import { chartAriaLabel } from '../internal/hover';
import { styles as localStyles } from './radar-chart.styles';

// ── Types ──────────────────────────────────────────────────────────

/**
 * One radar series — values align index-by-index with `categories`.
 * A `null` or negative value is treated as `0` (the vertex collapses to
 * the center), so a missing or below-baseline metric never inverts a spoke.
 */
export interface RadarSeries {
  id: string;
  label?: string;
  /** Palette slot (0-7). Defaults to input order. */
  colorIndex?: number;
  data: readonly (number | null)[];
}

export interface RadarChartProps
  extends
    ChartAccessibilityProps,
    ChartFormattingProps,
    ChartPaletteProps,
    ResponsiveChartSizeProps {
  /** Spoke labels, one per axis. Fewer than 3 renders nothing. */
  categories: readonly string[];
  /** Series to plot; each `data` aligns index-by-index with `categories`. */
  series: readonly RadarSeries[];
  /** SVG height in px. Width is measured from the container. Default 280. */
  height?: number;
  /** Outer value of the axis. Defaults to a nice bound of the data max. */
  max?: number;
  /** Concentric grid rings. Default 4. */
  levels?: number;
  showGrid?: boolean;
  showCategoryLabels?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
  /** Webs bloom open from the center on mount. Default true. */
  animate?: boolean;
  /** Accessible name. Defaults to the joined series labels. */
  label?: string;
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

interface RadarChartInnerProps {
  width: number;
  height: number;
  categories: readonly string[];
  series: readonly RadarSeries[];
  max?: number;
  levels: number;
  showGrid: boolean;
  showCategoryLabels: boolean;
  showTooltip: boolean;
  showLegend: boolean;
  animate: boolean;
  /** Accessible name — omitted when the svg is named by `labelledById`. */
  ariaLabel?: string;
  /** Id of the visible title element naming the svg (showLabel mode). */
  labelledById?: string;
  describedById?: string;
  formatters?: ChartFormatters;
  labels?: ChartLabels;
}

// ── Geometry ───────────────────────────────────────────────────────

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/** Null or negative collapses to the baseline (0). */
function baselineValue(value: number | null): number {
  return value == null || !Number.isFinite(value) || value < 0 ? 0 : value;
}

// ── Component ──────────────────────────────────────────────────────

/**
 * Radar (spider) chart: one polygon per series over shared category spokes.
 * Width is measured from the container (responsive); height is fixed. Webs
 * bloom open from the center on mount unless `animate` is disabled.
 */
export function RadarChart({
  categories,
  series,
  width: controlledWidth,
  initialWidth,
  height = 280,
  max,
  levels = 4,
  showGrid = true,
  showCategoryLabels = true,
  showTooltip = true,
  showLegend = true,
  animate = true,
  label,
  showLabel = false,
  description,
  'aria-describedby': describedBy,
  accessibleData,
  formatters,
  labels,
  palette,
  sx,
}: RadarChartProps) {
  validateMatrixData('RadarChart', categories, series);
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
      'metric',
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
        <RadarChartInner
          labels={labels}
          width={width}
          height={height}
          categories={categories}
          series={series}
          max={max}
          levels={levels}
          showGrid={showGrid}
          showCategoryLabels={showCategoryLabels}
          showTooltip={showTooltip}
          showLegend={showLegend}
          animate={animate}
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

function RadarChartInner({
  width,
  height,
  categories,
  series,
  max,
  levels,
  showGrid,
  showCategoryLabels,
  showTooltip,
  showLegend,
  animate,
  ariaLabel,
  labelledById,
  describedById,
  formatters,
  labels,
}: RadarChartInnerProps) {
  const categoryLabels = useMemo(
    () =>
      categories.map((category, index) =>
        formatChartCategory(category, formatters, { location: 'label', index }),
      ),
    [categories, formatters],
  );
  const layout = useMemo(
    () =>
      computeLayout({
        width,
        height,
        categories: categoryLabels,
        series,
        max,
        levels,
        showCategoryLabels,
      }),
    [width, height, categoryLabels, series, max, levels, showCategoryLabels],
  );

  // useState is required (no Base UI primitive exists for charts). Moving the
  // pointer within one spoke's wedge is a no-op re-render: React bails on the
  // Object.is-equal index, so pointermove stays cheap at any spoke count.
  const [hover, setHover] = useState<number | null>(null);

  const { cx, cy, n } = layout;

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    // Map client pixels into the viewBox (rendered width may be scaled).
    const svgX = ((event.clientX - rect.left) / rect.width) * width;
    const svgY = ((event.clientY - rect.top) / rect.height) * height;
    const dx = svgX - cx;
    const dy = svgY - cy;
    // 0 at top, growing clockwise — matches the spoke convention.
    let angle = Math.atan2(dx, -dy);
    if (angle < 0) angle += TAU;
    const index = Math.round(angle / (TAU / n)) % n;
    setHover((prev) => (prev === index ? prev : index));
  };

  const onPointerLeave = () => setHover(null);

  // Legend only reads `id`/`label` but is typed for the continuous-x
  // ChartSeries shape shared with line/area — adapt locally rather than
  // widen the shared component's type for a field it never uses.
  const legendSeries: ChartSeries[] = series.map((s, index) => ({
    id: s.id,
    colorIndex: s.colorIndex,
    label: formatChartCategory(s.label ?? s.id, formatters, {
      location: 'legend',
      seriesId: s.id,
      index,
    }),
    data: [],
  }));

  const hovered = showTooltip && hover != null && n >= 3 ? hover : null;

  const tooltipRows: TooltipRow[] = [];
  if (hovered != null) {
    for (let s = 0; s < series.length; s++) {
      tooltipRows.push({
        seriesIndex: s,
        colorIndex: resolveColorSlot(series[s], s),
        label: formatChartCategory(series[s].label ?? series[s].id, formatters, {
          location: 'tooltip',
          seriesId: series[s].id,
          index: s,
        }),
        value: formatChartValue(series[s].data[hovered] ?? 0, formatters, {
          location: 'tooltip',
          seriesId: series[s].id,
          index: hovered,
        }),
      });
    }
  }

  const anchor = hovered != null ? layout.vertices[hovered] : null;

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
          {...(showTooltip ? { onPointerMove, onPointerLeave } : {})}
        >
          {n >= 3 && (
            <>
              {showGrid && (
                <g aria-hidden="true">
                  {layout.rings.map((points, level) => (
                    <polygon
                      key={level}
                      points={points}
                      fill="none"
                      {...stylex.props(styles.gridLine)}
                    />
                  ))}
                  {layout.vertices.map((v, i) => (
                    <line
                      key={i}
                      x1={cx}
                      y1={cy}
                      x2={v.x}
                      y2={v.y}
                      {...stylex.props(styles.gridLine)}
                    />
                  ))}
                </g>
              )}
              {showCategoryLabels && (
                <g aria-hidden="true">
                  {layout.labels.map((l, i) => (
                    <text
                      key={i}
                      x={l.x}
                      y={l.y}
                      dy="0.32em"
                      textAnchor={l.anchor}
                      {...stylex.props(styles.axisTick)}
                    >
                      {categoryLabels[i]}
                    </text>
                  ))}
                </g>
              )}
              <g aria-hidden="true" {...stylex.props(animate && styles.bloomEnter)}>
                {layout.polygons.map((points, s) => (
                  <polygon
                    key={series[s].id}
                    points={points}
                    {...stylex.props(
                      localStyles.polygon,
                      fillSlot(resolveColorSlot(series[s], s)),
                      strokeSlot(resolveColorSlot(series[s], s)),
                    )}
                  />
                ))}
                {hovered != null &&
                  layout.marks[hovered].map((v, s) => (
                    <circle
                      key={series[s].id}
                      cx={v.x}
                      cy={v.y}
                      r={3.5}
                      {...stylex.props(
                        styles.crosshairDot,
                        fillSlot(resolveColorSlot(series[s], s)),
                      )}
                    />
                  ))}
              </g>
            </>
          )}
        </svg>
        {hovered != null && anchor != null && tooltipRows.length > 0 && (
          <Tooltip
            x={anchor.x}
            y={anchor.y}
            containerWidth={width}
            title={formatChartCategory(categories[hovered], formatters, {
              location: 'tooltip',
              index: hovered,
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
  series: readonly RadarSeries[];
  max?: number;
  levels: number;
  showCategoryLabels: boolean;
}

interface Point {
  x: number;
  y: number;
}

interface LayoutState {
  cx: number;
  cy: number;
  radius: number;
  n: number;
  /** Outer spoke ends at full radius — spoke lines, label anchors, tooltip. */
  vertices: Point[];
  /** Grid ring polygons, innermost → outermost, as `points` strings. */
  rings: string[];
  /** Per-category label position + horizontal anchor. */
  labels: Array<{ x: number; y: number; anchor: 'start' | 'middle' | 'end' }>;
  /** Series web `points` strings. */
  polygons: string[];
  /** Per-category, per-series vertex — hover dots. `marks[category][series]`. */
  marks: Point[][];
}

function computeLayout(options: LayoutOptions): LayoutState {
  const { width, height, categories, series, levels, showCategoryLabels } = options;
  const n = categories.length;
  const cx = width / 2;
  const cy = height / 2;
  const angles = Array.from({ length: n }, (_, i) => i * (TAU / n));
  const radius = showCategoryLabels
    ? labelAwareRadius(width, height, categories, angles)
    : Math.max(0, Math.min(width, height) / 2 - 8);

  if (n < 3) {
    return { cx, cy, radius, n, vertices: [], rings: [], labels: [], polygons: [], marks: [] };
  }

  let dataMax = 0;
  for (const s of series) {
    for (const v of s.data) {
      const b = baselineValue(v);
      if (b > dataMax) dataMax = b;
    }
  }
  // A nice upper bound gives even, readable rings. Never 0 — that would make
  // every vertex land at the center.
  const max = options.max ?? Math.max(nice(0, dataMax, 4)[1], 1);

  const vertices = angles.map((a) => polarToCartesian(cx, cy, radius, a));

  const rings: string[] = [];
  for (let level = 1; level <= levels; level++) {
    const r = (radius * level) / levels;
    rings.push(angles.map((a) => pointString(polarToCartesian(cx, cy, r, a))).join(' '));
  }

  const labels = angles.map((a) => {
    const sin = Math.sin(a);
    const cos = Math.cos(a);
    const p = polarToCartesian(cx, cy, radius + 12, a);
    const anchor: 'start' | 'middle' | 'end' =
      Math.abs(sin) < 0.1 ? 'middle' : sin > 0 ? 'start' : 'end';
    // Lift the top label, drop the bottom one so glyphs clear the web.
    const y = cos > 0.1 ? p.y - 4 : cos < -0.1 ? p.y + 4 : p.y;
    return { x: p.x, y, anchor };
  });

  const marks: Point[][] = angles.map(() => []);
  const polygons: string[] = series.map((s) => {
    const points: string[] = [];
    for (let i = 0; i < n; i++) {
      const value = clamp(baselineValue(s.data[i]), 0, max);
      const r = max > 0 ? (value / max) * radius : 0;
      const p = polarToCartesian(cx, cy, r, angles[i]);
      marks[i].push(p);
      points.push(pointString(p));
    }
    return points.join(' ');
  });

  return { cx, cy, radius, n, vertices, rings, labels, polygons, marks };
}

const LABEL_GAP = 12;
const LABEL_PADDING = 2;
const LABEL_HALF_HEIGHT = 6;

/** Largest web radius whose estimated label boxes remain inside the SVG. */
function labelAwareRadius(
  width: number,
  height: number,
  categories: readonly string[],
  angles: readonly number[],
): number {
  const cx = width / 2;
  const cy = height / 2;
  let radius = Math.max(0, Math.min(width, height) / 2 - 8);

  for (let index = 0; index < angles.length; index++) {
    const angle = angles[index];
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const labelWidth = estimateTextWidth(categories[index]);

    if (sin > 0.1) {
      radius = Math.min(radius, (width - LABEL_PADDING - labelWidth - cx) / sin - LABEL_GAP);
    } else if (sin < -0.1) {
      radius = Math.min(radius, (cx - LABEL_PADDING - labelWidth) / -sin - LABEL_GAP);
    }

    if (cos > 0.1) {
      radius = Math.min(radius, (cy - LABEL_PADDING - LABEL_HALF_HEIGHT - 4) / cos - LABEL_GAP);
    } else if (cos < -0.1) {
      radius = Math.min(
        radius,
        (height - LABEL_PADDING - LABEL_HALF_HEIGHT - 4 - cy) / -cos - LABEL_GAP,
      );
    }
  }

  return Math.max(0, radius);
}

function pointString(p: { x: number; y: number }): string {
  return `${round(p.x)},${round(p.y)}`;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
