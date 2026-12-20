'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { formatChartCategory, formatChartValue, formatShare } from '../core/format';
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
import {
  fillSlot,
  lightSlot,
  resolveColorSlot,
  strokeSlot,
  styles,
} from '../internal/chart.styles';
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
import { styles as localStyles } from './funnel-chart.styles';

// ── Types ──────────────────────────────────────────────────────────

export type FunnelFill = ChartFill;

export interface FunnelChartProps
  extends
    ChartAccessibilityProps,
    ChartFormattingProps,
    ChartPaletteProps,
    ResponsiveChartSizeProps {
  /**
   * Stages, rendered top to bottom in the given order — callers order their
   * own funnel, this component never re-sorts. Non-positive or non-finite
   * values are skipped.
   */
  data: readonly ChartDatum[];
  /** Segment paint treatment. Default `'solid'`. */
  fill?: FunnelFill;
  /** SVG height in px. Width is measured from the container. Default 280. */
  height?: number;
  /** Stage labels + values in a right gutter. Default true. */
  showLabels?: boolean;
  showTooltip?: boolean;
  /** Labels already name the stages, so the legend is opt-in. Default false. */
  showLegend?: boolean;
  /** Segments grow in from the center line, staggered top to bottom. Default true. */
  animate?: boolean;
  /** Accessible name. Defaults to the joined stage labels. */
  label?: string;
  /** Render `label` as a visible title above the plot. Default false. */
  showLabel?: boolean;
  /** StyleX style override — always wins over internal styles. */
  sx?: StyleXStyles;
}

interface FunnelMark {
  key: string;
  /** Index into `data` — color slot and tooltip identity. */
  index: number;
  d: string;
  anchor: { x: number; y: number };
  value: number;
  /** Conversion from the first visible stage, 0–1. */
  share: number;
  label: string;
  valueText: string;
  truncatedLabel: string;
}

// ── Component ──────────────────────────────────────────────────────

/**
 * Stage-to-stage conversion funnel. Width is measured from the container;
 * stages render as centered trapezoids, top to bottom in the given order —
 * callers own the ordering. A right-hand gutter carries stage labels and
 * values unless `showLabels` is off.
 */
export function FunnelChart({
  data,
  fill = 'solid',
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
  labels,
  palette,
  sx,
}: FunnelChartProps) {
  validateCategoricalData('FunnelChart', data);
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
        <FunnelChartInner
          labels={labels}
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

interface FunnelChartInnerProps {
  width: number;
  height: number;
  data: readonly ChartDatum[];
  fill: FunnelFill;
  showLabels: boolean;
  showTooltip: boolean;
  showLegend: boolean;
  animate: boolean;
  ariaLabel?: string;
  labelledById?: string;
  describedById?: string;
  formatters?: ChartFormatters;
  labels?: ChartLabels;
}

function FunnelChartInner({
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
  labels,
}: FunnelChartInnerProps) {
  const { marks, funnelAreaWidth } = useMemo(
    () => computeFunnel({ width, height, data, showLabels, formatters }),
    [width, height, data, showLabels, formatters],
  );

  const [hoverIndex, setHover] = useHoverTarget();
  const hovered = hoverIndex != null ? marks.find((m) => m.index === hoverIndex) : undefined;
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
  const labelX = funnelAreaWidth + 12;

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
            {marks.map((mark, i) => (
              <path
                key={mark.key}
                d={mark.d}
                fill={
                  fill === 'gradient'
                    ? seriesGradientUrl(gradientId, colorSlots[mark.index])
                    : undefined
                }
                {...(showTooltip ? { onPointerMove: () => setHover(mark.index) } : {})}
                {...stylex.props(
                  styles.bar,
                  fill === 'solid' && fillSlot(colorSlots[mark.index]),
                  fill === 'light' && lightSlot(colorSlots[mark.index]),
                  fill !== 'solid' && strokeSlot(colorSlots[mark.index]),
                  fill !== 'solid' && styles.barOutlined,
                  animate && localStyles.funnelEnter,
                  animate && styles.enterDelay(Math.min(i * 60, 300)),
                )}
              />
            ))}
          </g>
          {showLabels && (
            <g aria-hidden="true" {...stylex.props(animate && styles.fadeEnter)}>
              {marks.map((mark) => (
                <text key={mark.key} x={labelX} y={mark.anchor.y} dy="0.32em">
                  <tspan {...stylex.props(localStyles.funnelLabel)}>{mark.truncatedLabel}</tspan>
                  <tspan dx={4} {...stylex.props(localStyles.funnelValue)}>
                    {mark.valueText}
                  </tspan>
                </text>
              ))}
            </g>
          )}
        </svg>
        {showTooltip && hovered && (
          <Tooltip
            x={hovered.anchor.x}
            y={hovered.anchor.y}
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

// Deterministic character-width estimate — see internal/layout.ts's
// CHAR_WIDTH for why a DOM measure is avoided (forces pre-paint layout).
const CHAR_WIDTH = 6.6;
const GUTTER_PAD = 16; // breathing room baked into the gutter estimate
const LABEL_OFFSET = 12; // gap between the funnel area and the label start
const RIGHT_MARGIN = 8; // breathing room so labels never clip the svg edge
const LABEL_VALUE_GAP = 4; // dx between the label and value tspans
const TOP_PAD = 8;
const BOTTOM_PAD = 8;
const GAP = 4;

/** Two-decimal coordinate — keeps `d` strings compact. */
function r(v: number): number {
  return Math.round(v * 100) / 100;
}

function truncateLabel(text: string, maxChars: number): string {
  if (maxChars <= 0) return '';
  if (text.length <= maxChars) return text;
  if (maxChars === 1) return '…';
  return `${text.slice(0, maxChars - 1)}…`;
}

interface FunnelLayoutOptions {
  width: number;
  height: number;
  data: readonly ChartDatum[];
  showLabels: boolean;
  formatters?: ChartFormatters;
}

interface FunnelLayout {
  marks: FunnelMark[];
  funnelAreaWidth: number;
}

function computeFunnel(options: FunnelLayoutOptions): FunnelLayout {
  const { width, height, data, showLabels, formatters } = options;

  const visible = data
    .map((d, index) => ({ ...d, index }))
    .filter((d) => Number.isFinite(d.value) && d.value > 0);
  const n = visible.length;
  if (n === 0 || width <= 0) return { marks: [], funnelAreaWidth: width };

  const maxValue = Math.max(...visible.map((d) => d.value));

  let gutter = 0;
  if (showLabels) {
    let maxEstimate = 0;
    for (const d of visible) {
      const labelText = formatChartCategory(d.label ?? d.id, formatters, {
        location: 'label',
        seriesId: d.id,
        index: d.index,
      });
      const valueText = formatChartValue(d.value, formatters, {
        location: 'label',
        seriesId: d.id,
        index: d.index,
      });
      const estimate = (labelText.length + valueText.length + 3) * CHAR_WIDTH + GUTTER_PAD;
      if (estimate > maxEstimate) maxEstimate = estimate;
    }
    gutter = Math.min(maxEstimate, width * 0.4);
  }

  const funnelAreaWidth = Math.max(0, width - gutter);
  const centerX = funnelAreaWidth / 2;
  const innerGutterWidth = Math.max(0, gutter - LABEL_OFFSET - RIGHT_MARGIN);

  const totalGaps = (n - 1) * GAP;
  const segHeight = Math.max(0, (height - TOP_PAD - BOTTOM_PAD - totalGaps) / n);

  const firstValue = visible[0].value;

  const marks: FunnelMark[] = visible.map((d, i) => {
    const topWidth = (d.value / maxValue) * funnelAreaWidth;
    const nextValue = i < n - 1 ? visible[i + 1].value : d.value;
    const bottomWidth = (nextValue / maxValue) * funnelAreaWidth;

    const y0 = TOP_PAD + i * (segHeight + GAP);
    const y1 = y0 + segHeight;
    const midY = (y0 + y1) / 2;

    const topLeftX = centerX - topWidth / 2;
    const topRightX = centerX + topWidth / 2;
    const bottomRightX = centerX + bottomWidth / 2;
    const bottomLeftX = centerX - bottomWidth / 2;

    const dPath = `M${r(topLeftX)},${r(y0)} L${r(topRightX)},${r(y0)} L${r(bottomRightX)},${r(y1)} L${r(bottomLeftX)},${r(y1)} Z`;

    const rawLabel = d.label ?? d.id;
    const labelText = formatChartCategory(rawLabel, formatters, {
      location: 'label',
      seriesId: d.id,
      index: d.index,
    });
    const valueText = formatChartValue(d.value, formatters, {
      location: 'label',
      seriesId: d.id,
      index: d.index,
    });
    const valueWidth = valueText.length * CHAR_WIDTH;
    const availableForLabel = innerGutterWidth - valueWidth - LABEL_VALUE_GAP;
    const maxLabelChars = Math.max(0, Math.floor(availableForLabel / CHAR_WIDTH));

    return {
      key: d.id,
      index: d.index,
      d: dPath,
      anchor: { x: centerX, y: midY },
      value: d.value,
      share: d.value / firstValue,
      label: rawLabel,
      valueText,
      truncatedLabel: truncateLabel(labelText, maxLabelChars),
    };
  });

  return { marks, funnelAreaWidth };
}
