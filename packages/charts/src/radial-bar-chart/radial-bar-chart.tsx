'use client';

import { Fragment, useId, useMemo } from 'react';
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
import { styles as radialStyles } from './radial-bar-chart.styles';

// ── Types ──────────────────────────────────────────────────────────

export type RadialBarFill = ChartFill;

export interface RadialBarChartProps
  extends
    ChartAccessibilityProps,
    ChartFormattingProps,
    ChartPaletteProps,
    ResponsiveChartSizeProps {
  /** Rings, first datum outermost. Non-positive values render only the track. */
  data: readonly ChartDatum[];
  /** Value-arc paint treatment. Default `'solid'`. */
  fill?: RadialBarFill;
  /** SVG height in px. Width is measured from the container. Default 280. */
  height?: number;
  /** Scale ceiling shared by every ring. Defaults to the max positive value in `data`. */
  max?: number;
  /** Where every ring's sweep starts, degrees, 0 = 12 o'clock. Default 0. */
  startAngle?: number;
  /** Where every ring's sweep ends, degrees, clockwise. Default 270. */
  endAngle?: number;
  showTooltip?: boolean;
  showLegend?: boolean;
  /** Value arcs draw in from the start angle. Default true. */
  animate?: boolean;
  /** Accessible name. Defaults to the joined ring labels. */
  label?: string;
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

interface RingMark {
  key: string;
  /** Index into `data` — color slot and tooltip identity. */
  index: number;
  thickness: number;
  /** Full-sweep backdrop arc. '' for degenerate geometry. */
  trackD: string;
  /** Value-proportional arc. '' when the datum is non-positive/non-finite. */
  valueD: string;
  value: number;
  share: number;
  label: string;
  /** Mid-angle point of the value sweep, at the ring's radius — tooltip anchor. */
  point: { x: number; y: number };
}

// ── Component ──────────────────────────────────────────────────────

/**
 * Concentric stroked-arc chart: one ring per datum, scaled against a shared
 * `max`. Width is measured from the container; rings are centered and sized
 * to the smaller dimension. The first datum renders as the outermost ring.
 * `startAngle`/`endAngle` carve a partial sweep (e.g. a gauge).
 */
export function RadialBarChart({
  data,
  fill = 'solid',
  width: controlledWidth,
  initialWidth,
  height = 280,
  max = maxPositiveValue(data),
  startAngle = 0,
  endAngle = 270,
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
}: RadialBarChartProps) {
  validateCategoricalData('RadialBarChart', data);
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
        <RadialBarChartInner
          labels={labels}
          width={width}
          height={height}
          data={data}
          fill={fill}
          max={max}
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

interface RadialBarChartInnerProps {
  width: number;
  height: number;
  data: readonly ChartDatum[];
  fill: RadialBarFill;
  max: number;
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

function RadialBarChartInner({
  width,
  height,
  data,
  fill,
  max,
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
}: RadialBarChartInnerProps) {
  const rings = useMemo(
    () => computeRings({ width, height, data, max, startAngle, endAngle }),
    [width, height, data, max, startAngle, endAngle],
  );

  const [hoverIndex, setHover] = useHoverTarget();
  const hovered = hoverIndex != null ? rings.find((r) => r.index === hoverIndex) : undefined;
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
            {rings.map((ring) => (
              <Fragment key={ring.key}>
                {ring.trackD !== '' && (
                  <path
                    d={ring.trackD}
                    {...(showTooltip ? { onPointerMove: () => setHover(ring.index) } : {})}
                    {...stylex.props(radialStyles.track, radialStyles.ringWidth(ring.thickness))}
                  />
                )}
                {ring.valueD !== '' && (
                  <path
                    d={ring.valueD}
                    pathLength={1}
                    stroke={
                      fill === 'gradient'
                        ? seriesGradientUrl(gradientId, colorSlots[ring.index])
                        : undefined
                    }
                    {...(showTooltip ? { onPointerMove: () => setHover(ring.index) } : {})}
                    {...stylex.props(
                      radialStyles.value,
                      radialStyles.ringWidth(ring.thickness),
                      fill === 'solid' && strokeSlot(colorSlots[ring.index]),
                      fill === 'light' && lightStrokeSlot(colorSlots[ring.index]),
                      animate && styles.lineEnter,
                      animate && styles.enterDelay(Math.min(ring.index * 60, 300)),
                    )}
                  />
                )}
              </Fragment>
            ))}
          </g>
        </svg>
        {showTooltip && hovered && (
          <Tooltip
            x={hovered.point.x}
            y={hovered.point.y}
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

/** Default `max` — the largest positive, finite value in `data`, or 0. */
function maxPositiveValue(data: readonly ChartDatum[]): number {
  let result = 0;
  for (const datum of data) {
    if (Number.isFinite(datum.value) && datum.value > result) result = datum.value;
  }
  return result;
}

// Ring thickness carves the radial span from the outer edge down to 25% of
// it, leaving a breathing gap between rings.
const MIN_THICKNESS = 2;
const RING_GAP = 4;
const INNER_FRACTION = 0.25;

interface RingLayoutOptions {
  width: number;
  height: number;
  data: readonly ChartDatum[];
  max: number;
  startAngle: number;
  endAngle: number;
}

function computeRings(options: RingLayoutOptions): RingMark[] {
  const { width, height, data, max } = options;
  // 4px breathing room so antialiased edges never touch the svg border.
  const outer = Math.max(0, Math.min(width, height) / 2 - 4);
  if (outer <= 0 || data.length === 0) return [];

  const cx = width / 2;
  const cy = height / 2;
  const a0 = degreesToRadians(options.startAngle);
  const a1 = degreesToRadians(options.endAngle);

  const span = outer - outer * INNER_FRACTION;
  const n = data.length;
  const rawThickness = (span - RING_GAP * (n - 1)) / n;
  const thickness = Math.max(MIN_THICKNESS, rawThickness);

  return data.map((datum, index) => {
    const radius = outer - thickness / 2 - index * (thickness + RING_GAP);
    const trackD = arcLinePath(cx, cy, radius, a0, a1);

    const hasValue = Number.isFinite(datum.value) && datum.value > 0 && max > 0;
    const clamped = hasValue ? Math.min(datum.value, max) : 0;
    const fraction = hasValue ? clamped / max : 0;
    const valueEnd = a0 + fraction * (a1 - a0);
    const valueD = hasValue ? arcLinePath(cx, cy, radius, a0, valueEnd) : '';
    const midAngle = a0 + (fraction * (a1 - a0)) / 2;

    return {
      key: datum.id,
      index,
      thickness,
      trackD,
      valueD,
      value: datum.value,
      share: max > 0 ? datum.value / max : 0,
      label: datum.label ?? datum.id,
      point: polarToCartesian(cx, cy, radius, midAngle),
    };
  });
}
