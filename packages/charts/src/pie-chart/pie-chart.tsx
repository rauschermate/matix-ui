'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { arcLinePath } from '../core/arc';
import { formatValue } from '../core/format';
import { degreesToRadians, polarToCartesian } from '../core/polar';
import type { ChartDatum, ChartSeries } from '../core/types';
import { strokeSlot, styles } from '../internal/chart.styles';
import { chartAriaLabel } from '../internal/hover';
import { Legend } from '../internal/legend';
import { Tooltip } from '../internal/tooltip';
import { useHoverTarget } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';
import { styles as localStyles } from './pie-chart.styles';

// ── Types ──────────────────────────────────────────────────────────

export interface PieChartProps {
  /** Slices. Non-positive values are skipped. */
  data: readonly ChartDatum[];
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
   * Where this slice sits in the one continuous clockwise sweep, as
   * fractions of the total drawn angle: `drawStart` is when the sweeping
   * "hand" reaches it, `drawSpan` how long it takes to fill. Scaled to ms
   * at render so the whole disc reveals as a single smooth motion.
   */
  drawStart: number;
  drawSpan: number;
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
  sx,
}: PieChartProps) {
  const [ref, width] = useMeasuredWidth<HTMLDivElement>();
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
        <PieChartInner
          width={width}
          height={height}
          data={data}
          innerRadius={innerRadius}
          paddingAngle={paddingAngle}
          startAngle={startAngle}
          endAngle={endAngle}
          showTooltip={showTooltip}
          showLegend={showLegend}
          animate={animate}
          ariaLabel={hasTitle ? undefined : chartAriaLabel(label, data)}
          labelledById={hasTitle ? titleId : undefined}
        />
      )}
    </div>
  );
}

interface PieChartInnerProps {
  width: number;
  height: number;
  data: readonly ChartDatum[];
  innerRadius: number;
  paddingAngle: number;
  startAngle: number;
  endAngle: number;
  showTooltip: boolean;
  showLegend: boolean;
  animate: boolean;
  ariaLabel?: string;
  labelledById?: string;
}

function PieChartInner({
  width,
  height,
  data,
  innerRadius,
  paddingAngle,
  startAngle,
  endAngle,
  showTooltip,
  showLegend,
  animate,
  ariaLabel,
  labelledById,
}: PieChartInnerProps) {
  const slices = useMemo(
    () => computeSlices({ width, height, data, innerRadius, paddingAngle, startAngle, endAngle }),
    [width, height, data, innerRadius, paddingAngle, startAngle, endAngle],
  );

  const [hoverIndex, setHover] = useHoverTarget();
  const hovered = hoverIndex != null ? slices.find((s) => s.index === hoverIndex) : undefined;

  const legendSeries: ChartSeries[] = data.map((d) => ({ id: d.id, label: d.label, data: [] }));

  return (
    <>
      <svg
        role="img"
        aria-label={ariaLabel}
        aria-labelledby={labelledById}
        viewBox={`0 0 ${width} ${height}`}
        height={height}
        {...stylex.props(styles.svg)}
        {...(showTooltip ? { onPointerLeave: () => setHover(null) } : {})}
      >
        <g aria-hidden="true">
          {slices.map((slice) => (
            <path
              key={slice.key}
              d={slice.d}
              pathLength={1}
              {...(showTooltip ? { onPointerEnter: () => setHover(slice.index) } : {})}
              {...stylex.props(
                localStyles.slice,
                localStyles.sliceWidth(slice.thickness),
                strokeSlot(slice.index),
                // One continuous clockwise wipe: each slice draws during its
                // own window of the shared sweep, back to back, at constant
                // angular speed (linear) so there's no seam between slices.
                animate && styles.lineEnter,
                animate &&
                  localStyles.sweep(
                    Math.round(slice.drawStart * SWEEP_MS),
                    Math.max(1, Math.round(slice.drawSpan * SWEEP_MS)),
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
              label: hovered.label,
              value: `${formatValue(hovered.value)} · ${formatShare(hovered.share)}`,
            },
          ]}
        />
      )}
      {showLegend && <Legend series={legendSeries} />}
    </>
  );
}

// ── Layout ─────────────────────────────────────────────────────────

// Total time for the hand to sweep the full drawn angle. Matches the radial
// charts' angular draw speed (~a full turn in this window); the eye follows
// the sweep, so it sits above the motion scale's chrome ceiling on purpose.
const SWEEP_MS = 800;

function formatShare(share: number): string {
  const pct = share * 100;
  return `${pct < 10 ? pct.toFixed(1) : Math.round(pct)}%`;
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
  // Normalize sweep positions to [0, 1] of the total angle so the reveal is
  // one hand moving at constant speed — including across padding gaps, where
  // it keeps moving but draws nothing.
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
    slices.push({
      key: datum.id,
      index: datum.index,
      drawStart: Math.max(0, (a0 - start) * norm),
      drawSpan: Math.max(0, (a1 - a0) * norm),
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
