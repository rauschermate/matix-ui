'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { arcLinePath } from '../core/arc';
import { formatChartCategory, formatChartValue, formatShare } from '../core/format';
import { degreesToRadians, polarToCartesian } from '../core/polar';
import type {
  ChartAccessibilityProps,
  ChartLabels,
  ChartDatum,
  ChartFill,
  ChartFormatters,
  ChartFormattingProps,
  ChartSeries,
  ResponsiveChartSizeProps,
} from '../core/types';
import { categoricalAccessibleData, useChartAccessibility } from '../internal/accessibility';
import { lightStrokeSlot, resolveColorSlot, strokeSlot, styles } from '../internal/chart.styles';
import { SeriesGradientDefs, seriesGradientUrl } from '../internal/fill';
import { chartAriaLabel } from '../internal/hover';
import { Legend } from '../internal/legend';
import { PlotFrame } from '../internal/plot-frame';
import { Tooltip } from '../internal/tooltip';
import { useHoverTarget } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';
import { paletteTheme } from '../internal/palette.styles';
import type { ChartPaletteProps } from '../internal/palette.styles';
import { validateCategoricalData } from '../internal/validation';
import { styles as localStyles } from './pie-chart.styles';

// ── Types ──────────────────────────────────────────────────────────

export type PieFill = ChartFill;

export interface PieChartProps
  extends
    ChartAccessibilityProps,
    ChartFormattingProps,
    ChartPaletteProps,
    ResponsiveChartSizeProps {
  /** Slices. Non-positive values are skipped. */
  data: readonly ChartDatum[];
  /** Slice paint treatment. Default `'solid'`. */
  fill?: PieFill;
  /** SVG height in px. Width is measured from the container. Default 280. */
  height?: number;
  /**
   * Hole radius as a fraction of the outer radius, 0–0.9.
   * 0 renders a pie; ~0.6 renders a donut. Default 0.
   */
  innerRadius?: number;
  /** Angular gap between slices, in degrees. Default 0. */
  paddingAngle?: number;
  /** Where the first slice starts, degrees, 0 = 12 o'clock. Default 0. */
  startAngle?: number;
  /** Where the last slice ends, degrees. Default 360 (full circle). */
  endAngle?: number;
  showTooltip?: boolean;
  showLegend?: boolean;
  /** Slices sweep in clockwise, staggered around the disc. Default true. */
  animate?: boolean;
  /** Accessible name. Defaults to the joined slice labels. */
  label?: string;
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

interface SliceMark {
  key: string;
  /** Index into `data` — color slot and tooltip identity. */
  index: number;
  /**
   * This slice's window in the one continuous clockwise sweep, as fractions
   * of the total sweep time (already mapped through the `easingEnter` curve,
   * so the hand decelerates into the finish like every other chart's
   * draw-in): `enterDelay` is when it starts filling, `enterDuration` how
   * long it takes. Scaled to ms at render.
   */
  enterDelay: number;
  enterDuration: number;
  /** Stroked arc at the ring's mid-radius; stroke width carries the ring thickness. */
  d: string;
  /** Ring thickness in px — full radius for a pie, the band for a donut. */
  thickness: number;
  centroid: { x: number; y: number };
  value: number;
  share: number;
  label: string;
}

// ── Component ──────────────────────────────────────────────────────

/**
 * Part-to-whole pie / donut chart. Width is measured from the container;
 * the disc is centered and sized to the smaller dimension. `innerRadius`
 * turns the pie into a donut; `startAngle`/`endAngle` carve partial rings.
 */
export function PieChart({
  data,
  fill = 'solid',
  width: controlledWidth,
  initialWidth,
  height = 280,
  innerRadius = 0,
  paddingAngle = 0,
  startAngle = 0,
  endAngle = 360,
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
}: PieChartProps) {
  validateCategoricalData('PieChart', data);
  const [ref, width] = useMeasuredWidth<HTMLDivElement>({ width: controlledWidth, initialWidth });
  const fallbackLabel = chartAriaLabel(undefined, data);
  const accessibility = useChartAccessibility({
    label,
    fallbackLabel,
    showLabel,
    description,
    describedBy,
    accessibleData,
    generatedData: [categoricalAccessibleData, data, label ?? fallbackLabel, formatters, labels],
  });

  return (
    <div
      ref={ref}
      {...stylex.props(
        styles.container,
        styles.containerHeight(height),
        paletteTheme(palette, data.length),
        sx,
      )}
    >
      {accessibility.hasVisibleTitle && (
        <div id={accessibility.titleId} {...stylex.props(styles.title)}>
          {label}
        </div>
      )}
      {width > 0 && (
        <PieChartInner
          labels={labels}
          width={width}
          height={height}
          data={data}
          fill={fill}
          innerRadius={innerRadius}
          paddingAngle={paddingAngle}
          startAngle={startAngle}
          endAngle={endAngle}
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

interface PieChartInnerProps {
  width: number;
  height: number;
  data: readonly ChartDatum[];
  fill: PieFill;
  innerRadius: number;
  paddingAngle: number;
  startAngle: number;
  endAngle: number;
  showTooltip: boolean;
  showLegend: boolean;
  animate: boolean;
  ariaLabel?: string;
  labelledById?: string;
  describedById?: string;
  formatters?: ChartFormatters;
  labels?: ChartLabels;
}

function PieChartInner({
  width,
  height,
  data,
  fill,
  innerRadius,
  paddingAngle,
  startAngle,
  endAngle,
  showTooltip,
  showLegend,
  animate,
  ariaLabel,
  labelledById,
  describedById,
  formatters,
  labels,
}: PieChartInnerProps) {
  const slices = useMemo(
    () => computeSlices({ width, height, data, innerRadius, paddingAngle, startAngle, endAngle }),
    [width, height, data, innerRadius, paddingAngle, startAngle, endAngle],
  );

  const [hoverIndex, setHover] = useHoverTarget();
  const hovered = hoverIndex != null ? slices.find((s) => s.index === hoverIndex) : undefined;
  const gradientId = useId().replace(/:/g, '');
  const colorSlots = data.map((datum, index) => resolveColorSlot(datum, index));

  const legendSeries: ChartSeries[] = data.map((d, index) => ({
    id: d.id,
    colorIndex: d.colorIndex,
    label: formatChartCategory(d.label ?? d.id, formatters, {
      location: 'legend',
      seriesId: d.id,
      index,
    }),
    data: [],
  }));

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
          {...(showTooltip ? { onPointerLeave: () => setHover(null) } : {})}
        >
          {fill === 'gradient' && (
            <defs>
              <SeriesGradientDefs id={gradientId} colorSlots={colorSlots} />
            </defs>
          )}
          <g aria-hidden="true">
            {slices.map((slice) => (
              <path
                key={slice.key}
                d={slice.d}
                pathLength={1}
                stroke={
                  fill === 'gradient'
                    ? seriesGradientUrl(gradientId, colorSlots[slice.index])
                    : undefined
                }
                {...(showTooltip ? { onPointerMove: () => setHover(slice.index) } : {})}
                {...stylex.props(
                  localStyles.slice,
                  localStyles.sliceWidth(slice.thickness),
                  fill === 'solid' && strokeSlot(colorSlots[slice.index]),
                  fill === 'light' && lightStrokeSlot(colorSlots[slice.index]),
                  // One continuous clockwise wipe: each slice fills during its
                  // own back-to-back window of the shared sweep. The windows are
                  // sized from the eased timeline, so the hand slows into the
                  // finish as one motion — no seam or restart between slices.
                  animate && styles.lineEnter,
                  animate &&
                    localStyles.sweep(
                      Math.round(slice.enterDelay * SWEEP_MS),
                      Math.max(1, Math.round(slice.enterDuration * SWEEP_MS)),
                    ),
                )}
              />
            ))}
          </g>
        </svg>
        {showTooltip && hovered && (
          <Tooltip
            x={hovered.centroid.x}
            y={hovered.centroid.y}
            containerWidth={width}
            rows={[
              {
                seriesIndex: hovered.index,
                colorIndex: resolveColorSlot(data[hovered.index], hovered.index),
                label: formatChartCategory(hovered.label, formatters, {
                  location: 'tooltip',
                  seriesId: hovered.key,
                  index: hovered.index,
                }),
                value: `${formatChartValue(hovered.value, formatters, {
                  location: 'tooltip',
                  seriesId: hovered.key,
                  index: hovered.index,
                })} · ${formatShare(hovered.share)}`,
              },
            ]}
          />
        )}
      </PlotFrame>
      {showLegend && <Legend series={legendSeries} label={labels?.legend} />}
    </>
  );
}

// ── Layout ─────────────────────────────────────────────────────────

// Total time for the whole disc to draw. The eased mapping front-loads the
// angle, so it reads faster than this and settles into a soft stop.
const SWEEP_MS = 450;

/**
 * Time fraction at which the sweep reaches a given angle fraction, under a
 * cubic ease-out (`value = 1-(1-t)³`). That's the deceleration shape of the
 * shared `easingEnter` token — same ease-out family as every other chart's
 * draw-in — without the bezier's early time-warp, which over a full circle
 * would pop most of the disc in at once instead of sweeping it. Mapping each
 * slice's angular bounds through this makes the whole multi-slice reveal
 * decelerate as one continuous motion into a soft finish.
 */
function easeEnterTime(angleFraction: number): number {
  const f = Math.min(1, Math.max(0, angleFraction));
  return 1 - Math.cbrt(1 - f);
}

interface SliceLayoutOptions {
  width: number;
  height: number;
  data: readonly ChartDatum[];
  innerRadius: number;
  paddingAngle: number;
  startAngle: number;
  endAngle: number;
}

function computeSlices(options: SliceLayoutOptions): SliceMark[] {
  const { width, height, data } = options;
  // 4px breathing room so antialiased edges never touch the svg border.
  const outer = Math.max(0, Math.min(width, height) / 2 - 4);
  const inner = Math.min(0.9, Math.max(0, options.innerRadius)) * outer;
  const cx = width / 2;
  const cy = height / 2;
  const pad = degreesToRadians(Math.max(0, options.paddingAngle));

  // Slices are stroked arcs at the ring's mid-radius: stroke width carries
  // the ring thickness (the full radius for a pie, the band for a donut), so
  // each slice can draw in clockwise like a radial bar. The butt cap is
  // radial, giving the same crisp sector edges a filled wedge would.
  const midRadius = (inner + outer) / 2;
  const thickness = outer - inner;

  const positive = data
    .map((d, index) => ({ ...d, index }))
    .filter((d) => Number.isFinite(d.value) && d.value > 0);
  const total = positive.reduce((sum, d) => sum + d.value, 0);
  if (total <= 0 || outer <= 0 || thickness <= 0) return [];

  const start = degreesToRadians(options.startAngle);
  const sweepTotal = degreesToRadians(options.endAngle) - start;
  // Angle position → [0, 1] of the total sweep. The hand tracks angle
  // (including across padding gaps, where it keeps moving but draws nothing),
  // then the easing maps that angle position to a time.
  const norm = sweepTotal !== 0 ? 1 / sweepTotal : 0;

  const slices: SliceMark[] = [];
  let cursor = start;
  for (const datum of positive) {
    const share = datum.value / total;
    const segStart = cursor;
    const segEnd = cursor + share * sweepTotal;
    cursor = segEnd;
    // Inset both edges by half the pad so neighbouring slices separate.
    const a0 = segStart + pad / 2;
    const a1 = segEnd - pad / 2;
    const d = arcLinePath(cx, cy, midRadius, a0, a1);
    if (d === '') continue; // consumed by its own padding
    const tStart = easeEnterTime((a0 - start) * norm);
    const tEnd = easeEnterTime((a1 - start) * norm);
    slices.push({
      key: datum.id,
      index: datum.index,
      enterDelay: tStart,
      enterDuration: Math.max(0, tEnd - tStart),
      d,
      thickness,
      centroid: polarToCartesian(cx, cy, midRadius, (a0 + a1) / 2),
      value: datum.value,
      share,
      label: datum.label ?? datum.id,
    });
  }
  return slices;
}
