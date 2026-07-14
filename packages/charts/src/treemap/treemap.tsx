'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { formatChartCategory, formatChartValue } from '../core/format';
import { treemapLayout } from '../core/treemap';
import type {
  ChartAccessibilityProps,
  ChartDatum,
  ChartFill,
  ChartFormatters,
  ChartFormattingProps,
  ChartSeries,
  ResponsiveChartSizeProps,
} from '../core/types';
import { categoricalAccessibleData, useChartAccessibility } from '../internal/accessibility';
import { fillSlot, resolveColorSlot, softSlot, strokeSlot, styles } from '../internal/chart.styles';
import { SeriesGradientDefs, seriesGradientUrl } from '../internal/fill';
import { chartAriaLabel } from '../internal/hover';
import { Legend } from '../internal/legend';
import { PlotFrame } from '../internal/plot-frame';
import { Tooltip } from '../internal/tooltip';
import { useHoverTarget } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';
import { validateCategoricalData } from '../internal/validation';
import { styles as localStyles } from './treemap.styles';

// ── Types ──────────────────────────────────────────────────────────

export type TreemapFill = ChartFill;

export interface TreemapProps
  extends ChartAccessibilityProps, ChartFormattingProps, ResponsiveChartSizeProps {
  /** Cells. Non-positive values are skipped. */
  data: readonly ChartDatum[];
  /** Cell paint treatment. Default `'light'`. */
  fill?: TreemapFill;
  /** SVG height in px. Width is measured from the container. Default 280. */
  height?: number;
  /** Render label (and value, given room) inside cells that fit. Default true. */
  showLabels?: boolean;
  showTooltip?: boolean;
  /** Off by default — cell labels already carry identity. */
  showLegend?: boolean;
  /** Cells fade in, staggered by size rank. Default true. */
  animate?: boolean;
  /** Accessible name. Defaults to the joined cell labels. */
  label?: string;
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

interface CellMark {
  key: string;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
  share: number;
  label: string;
  /** Truncated to fit, or null when the cell is too small for text. */
  labelText: string | null;
  /** Rendered under the label only when the cell is tall enough. */
  valueText: string | null;
}

// ── Component ──────────────────────────────────────────────────────

/**
 * Squarified treemap over a flat list of values. Area is proportional to
 * value; big cells label themselves, small cells speak through the tooltip.
 */
export function Treemap({
  data,
  fill = 'light',
  width: controlledWidth,
  initialWidth,
  height = 280,
  showLabels = true,
  showTooltip = true,
  showLegend = false,
  animate = true,
  label,
  showLabel = false,
  description,
  'aria-describedby': describedBy,
  accessibleData,
  formatters,
  sx,
}: TreemapProps) {
  validateCategoricalData('Treemap', data);
  const [ref, width] = useMeasuredWidth<HTMLDivElement>({ width: controlledWidth, initialWidth });
  const fallbackLabel = chartAriaLabel(undefined, data);
  const accessibility = useChartAccessibility({
    label,
    fallbackLabel,
    showLabel,
    description,
    describedBy,
    accessibleData,
    generatedData: categoricalAccessibleData(data, label ?? fallbackLabel, formatters),
  });

  return (
    <div ref={ref} {...stylex.props(styles.container, styles.containerHeight(height), sx)}>
      {accessibility.hasVisibleTitle && (
        <div id={accessibility.titleId} {...stylex.props(styles.title)}>
          {label}
        </div>
      )}
      {width > 0 && (
        <TreemapInner
          width={width}
          height={height}
          data={data}
          fill={fill}
          showLabels={showLabels}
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

interface TreemapInnerProps {
  width: number;
  height: number;
  data: readonly ChartDatum[];
  fill: TreemapFill;
  showLabels: boolean;
  showTooltip: boolean;
  showLegend: boolean;
  animate: boolean;
  ariaLabel?: string;
  labelledById?: string;
  describedById?: string;
  formatters?: ChartFormatters;
}

function TreemapInner({
  width,
  height,
  data,
  fill,
  showLabels,
  showTooltip,
  showLegend,
  animate,
  ariaLabel,
  labelledById,
  describedById,
  formatters,
}: TreemapInnerProps) {
  const cells = useMemo(
    () => computeCells(data, width, height, formatters),
    [data, width, height, formatters],
  );

  const [hoverIndex, setHover] = useHoverTarget();
  const hovered = hoverIndex != null ? cells.find((c) => c.index === hoverIndex) : undefined;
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
            {cells.map((cell, rank) => (
              <g
                key={cell.key}
                {...stylex.props(
                  animate && styles.fadeEnter,
                  animate && styles.enterDelay(Math.min(rank * 30, 300)),
                )}
              >
                <rect
                  x={cell.x}
                  y={cell.y}
                  width={cell.width}
                  height={cell.height}
                  rx={3}
                  fill={
                    fill === 'gradient'
                      ? seriesGradientUrl(gradientId, colorSlots[cell.index])
                      : undefined
                  }
                  {...(showTooltip ? { onPointerMove: () => setHover(cell.index) } : {})}
                  {...stylex.props(
                    localStyles.cell,
                    fill === 'solid' && fillSlot(colorSlots[cell.index]),
                    fill === 'light' && softSlot(colorSlots[cell.index]),
                    strokeSlot(colorSlots[cell.index]),
                  )}
                />
                {showLabels && cell.labelText != null && (
                  <text
                    x={cell.x + 8}
                    y={cell.y + 18}
                    pointerEvents="none"
                    {...stylex.props(localStyles.cellLabel)}
                  >
                    {cell.labelText}
                  </text>
                )}
                {showLabels && cell.valueText != null && (
                  <text
                    x={cell.x + 8}
                    y={cell.y + 34}
                    pointerEvents="none"
                    {...stylex.props(localStyles.cellValue)}
                  >
                    {cell.valueText}
                  </text>
                )}
              </g>
            ))}
          </g>
        </svg>
        {showTooltip && hovered && (
          <Tooltip
            x={hovered.x + hovered.width / 2}
            y={hovered.y + hovered.height / 2}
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
      {showLegend && <Legend series={legendSeries} />}
    </>
  );
}

// ── Layout ─────────────────────────────────────────────────────────

/** ~0.55em at 12px — same deterministic estimate as internal/layout.ts. */
const CHAR_WIDTH = 6.6;
const CELL_PAD = 8;

function formatShare(share: number): string {
  const pct = share * 100;
  return `${pct < 10 ? pct.toFixed(1) : Math.round(pct)}%`;
}

/** Truncate to what fits the cell, or null when even a stub won't. */
function fitText(text: string, cellWidth: number): string | null {
  const room = Math.floor((cellWidth - CELL_PAD * 2) / CHAR_WIDTH);
  if (text.length <= room) return text;
  if (room < 4) return null;
  return `${text.slice(0, room - 1)}…`;
}

function computeCells(
  data: readonly ChartDatum[],
  width: number,
  height: number,
  formatters?: ChartFormatters,
): CellMark[] {
  const rects = treemapLayout(
    data.map((d) => d.value),
    { x: 0, y: 0, width, height },
  );
  const total = data.reduce(
    (sum, d) => sum + (Number.isFinite(d.value) && d.value > 0 ? d.value : 0),
    0,
  );

  const cells: CellMark[] = [];
  for (let i = 0; i < data.length; i++) {
    const rect = rects[i];
    // 2px gutters: inset every cell by 1px per side.
    const w = rect.width - 2;
    const h = rect.height - 2;
    if (w <= 0 || h <= 0) continue;
    const rawLabel = data[i].label ?? data[i].id;
    const cellLabel = formatChartCategory(rawLabel, formatters, {
      location: 'label',
      seriesId: data[i].id,
      index: i,
    });
    const labelText = h >= 26 ? fitText(cellLabel, w) : null;
    const valueText =
      labelText != null && h >= 44
        ? fitText(
            formatChartValue(data[i].value, formatters, {
              location: 'label',
              seriesId: data[i].id,
              index: i,
            }),
            w,
          )
        : null;
    cells.push({
      key: data[i].id,
      index: i,
      x: rect.x + 1,
      y: rect.y + 1,
      width: w,
      height: h,
      value: data[i].value,
      share: total > 0 ? data[i].value / total : 0,
      label: rawLabel,
      labelText,
      valueText,
    });
  }
  // Stagger the enter animation by size, biggest first — matches how the
  // eye scans a treemap.
  return cells.sort((a, b) => b.width * b.height - a.width * a.height);
}
