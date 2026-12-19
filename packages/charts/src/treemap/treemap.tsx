'use client';

import { useId, useMemo } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import {
  formatChartCategory,
  formatChartSecondaryValue,
  formatChartValue,
  formatShare,
} from '../core/format';
import { treemapLayout } from '../core/treemap';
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
import {
  categoricalAccessibleData,
  chartLabels,
  useChartAccessibility,
} from '../internal/accessibility';
import {
  fillSlot,
  resolveColorSlot,
  SERIES_COUNT,
  softSlot,
  strokeSlot,
  styles,
  toneBg,
} from '../internal/chart.styles';
import { diagonalGradientProps, SeriesGradientDefs, seriesGradientUrl } from '../internal/fill';
import { chartAriaLabel } from '../internal/hover';
import { Legend } from '../internal/legend';
import { PlotFrame } from '../internal/plot-frame';
import { Tooltip } from '../internal/tooltip';
import type { TooltipColorTone, TooltipRow } from '../internal/tooltip';
import { useHoverTarget } from '../internal/use-hover-index';
import { useMeasuredWidth } from '../internal/use-measure';
import { paletteTheme } from '../internal/palette.styles';
import type { ChartPaletteProps } from '../internal/palette.styles';
import { validateCategoricalData, validateSecondaryValues } from '../internal/validation';
import { styles as localStyles } from './treemap.styles';

// ── Types ──────────────────────────────────────────────────────────

export type TreemapFill = ChartFill;
export type TreemapColorBy = 'single' | 'id' | 'secondaryValue';

export interface TreemapDatum extends ChartDatum {
  /** Optional second quantitative channel, independent from area. */
  secondaryValue?: number;
}

export interface TreemapProps
  extends
    ChartAccessibilityProps,
    ChartFormattingProps,
    ChartPaletteProps,
    ResponsiveChartSizeProps {
  /** Cells. Non-positive values are skipped. */
  data: readonly TreemapDatum[];
  /** Cell paint treatment. Default `'light'`. */
  fill?: TreemapFill;
  /** How cell colors are allocated. Default `'single'`. */
  colorBy?: TreemapColorBy;
  /** Label for the optional secondary-value channel. Default `'Secondary value'`. */
  secondaryValueLabel?: string;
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
  secondaryValue?: number;
  share: number;
  label: string;
  /** Truncated to fit, or null when the cell is too small for text. */
  labelText: string | null;
  /** Rendered under the label only when the cell is tall enough. */
  valueText: string | null;
  /** Third line, rendered only when a finite secondary value and room exist. */
  secondaryValueText: string | null;
}

// ── Component ──────────────────────────────────────────────────────

/**
 * Squarified treemap over a flat list of values. Area is proportional to
 * value; big cells label themselves, small cells speak through the tooltip.
 */
export function Treemap({
  data,
  fill = 'light',
  colorBy = 'single',
  secondaryValueLabel = 'Secondary value',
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
}: TreemapProps) {
  validateCategoricalData('Treemap', data);
  validateSecondaryValues('Treemap', data);
  const [ref, width] = useMeasuredWidth<HTMLDivElement>({ width: controlledWidth, initialWidth });
  const fallbackLabel = chartAriaLabel(undefined, data);
  const accessibility = useChartAccessibility({
    label,
    fallbackLabel,
    showLabel,
    description,
    describedBy,
    accessibleData,
    generatedData: [
      categoricalAccessibleData,
      data,
      label ?? fallbackLabel,
      formatters,
      labels,
      data.some((datum) => datum.secondaryValue != null) ? secondaryValueLabel : undefined,
    ],
  });

  return (
    <div
      ref={ref}
      {...stylex.props(
        styles.container,
        styles.containerHeight(height),
        paletteTheme(palette, colorBy === 'id' ? SERIES_COUNT : 1),
        sx,
      )}
    >
      {accessibility.hasVisibleTitle && (
        <div id={accessibility.titleId} {...stylex.props(styles.title)}>
          {label}
        </div>
      )}
      {width > 0 && (
        <TreemapInner
          labels={labels}
          width={width}
          height={height}
          data={data}
          fill={fill}
          colorBy={colorBy}
          secondaryValueLabel={secondaryValueLabel}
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
  data: readonly TreemapDatum[];
  fill: TreemapFill;
  colorBy: TreemapColorBy;
  secondaryValueLabel: string;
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

function TreemapInner({
  width,
  height,
  data,
  fill,
  colorBy,
  secondaryValueLabel,
  showLabels,
  showTooltip,
  showLegend,
  animate,
  ariaLabel,
  labelledById,
  describedById,
  formatters,
  labels,
}: TreemapInnerProps) {
  const cells = useMemo(
    () => computeCells(data, width, height, formatters),
    [data, width, height, formatters],
  );

  const [hoverIndex, setHover] = useHoverTarget();
  const hovered = hoverIndex != null ? cells.find((c) => c.index === hoverIndex) : undefined;
  const gradientId = useId().replace(/:/g, '');
  const colorSlots = useMemo(
    () => data.map((datum, index) => resolveTreemapColorSlot(datum, index, colorBy)),
    [data, colorBy],
  );
  const maxSecondaryMagnitude = useMemo(() => maxAbsoluteSecondaryValue(data), [data]);
  const secondaryGradientBuckets = useMemo(
    () => data.map((datum) => secondaryGradientBucket(datum.secondaryValue, maxSecondaryMagnitude)),
    [data, maxSecondaryMagnitude],
  );
  const usedSecondaryGradientBuckets = useMemo(
    () => Array.from(new Set(cells.map((cell) => secondaryGradientBuckets[cell.index]))),
    [cells, secondaryGradientBuckets],
  );

  const legendSeries: ChartSeries[] = useMemo(
    () =>
      data.map((d, index) => ({
        id: d.id,
        colorIndex: colorSlots[index],
        label: formatChartCategory(d.label ?? d.id, formatters, {
          location: 'legend',
          seriesId: d.id,
          index,
        }),
        data: [],
      })),
    [data, colorSlots, formatters],
  );

  const tooltipRows: TooltipRow[] = [];
  if (hovered) {
    const datum = data[hovered.index];
    tooltipRows.push({
      seriesIndex: hovered.index,
      colorIndex: colorSlots[hovered.index],
      colorTone:
        colorBy === 'secondaryValue' ? secondaryColorTone(datum.secondaryValue) : undefined,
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
    });
    if (datum.secondaryValue != null && Number.isFinite(datum.secondaryValue)) {
      tooltipRows.push({
        seriesIndex: data.length + hovered.index,
        colorTone: secondaryColorTone(datum.secondaryValue),
        label: secondaryValueLabel,
        value: formatChartSecondaryValue(datum.secondaryValue, formatters, {
          location: 'tooltip',
          seriesId: hovered.key,
          index: hovered.index,
        }),
      });
    }
  }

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
              {colorBy === 'secondaryValue' ? (
                usedSecondaryGradientBuckets.map((bucket) => (
                  <linearGradient
                    key={bucket}
                    id={secondaryGradientId(gradientId, bucket)}
                    {...diagonalGradientProps}
                  >
                    <stop
                      offset="0%"
                      stopColor={secondaryBucketFillColor(bucket, 'gradientStart')}
                    />
                    <stop
                      offset="100%"
                      stopColor={secondaryBucketFillColor(bucket, 'gradientEnd')}
                    />
                  </linearGradient>
                ))
              ) : (
                <SeriesGradientDefs id={gradientId} colorSlots={colorSlots} />
              )}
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
                  data-cell-id={cell.key}
                  fill={
                    colorBy === 'secondaryValue'
                      ? fill === 'gradient'
                        ? `url(#${secondaryGradientId(
                            gradientId,
                            secondaryGradientBuckets[cell.index],
                          )})`
                        : secondaryFillColor(cell.secondaryValue, maxSecondaryMagnitude, fill)
                      : fill === 'gradient'
                        ? seriesGradientUrl(gradientId, colorSlots[cell.index])
                        : undefined
                  }
                  stroke={
                    colorBy === 'secondaryValue'
                      ? secondaryStrokeColor(cell.secondaryValue)
                      : undefined
                  }
                  {...(showTooltip ? { onPointerMove: () => setHover(cell.index) } : {})}
                  {...stylex.props(
                    localStyles.cell,
                    colorBy !== 'secondaryValue' &&
                      fill === 'solid' &&
                      fillSlot(colorSlots[cell.index]),
                    colorBy !== 'secondaryValue' &&
                      fill === 'light' &&
                      softSlot(colorSlots[cell.index]),
                    colorBy !== 'secondaryValue' && strokeSlot(colorSlots[cell.index]),
                  )}
                />
                {showLabels && cell.labelText != null && (
                  <text
                    x={cell.x + 8}
                    y={cell.y + 18}
                    pointerEvents="none"
                    {...stylex.props(
                      localStyles.cellLabel,
                      fill !== 'light' && localStyles.strongFillText,
                    )}
                  >
                    {cell.labelText}
                  </text>
                )}
                {showLabels && cell.valueText != null && (
                  <text
                    x={cell.x + 8}
                    y={cell.y + 34}
                    pointerEvents="none"
                    {...stylex.props(
                      localStyles.cellValue,
                      fill !== 'light' && localStyles.strongFillText,
                    )}
                  >
                    {cell.valueText}
                  </text>
                )}
                {showLabels && cell.secondaryValueText != null && (
                  <text
                    x={cell.x + 8}
                    y={cell.y + 50}
                    pointerEvents="none"
                    {...stylex.props(
                      localStyles.cellValue,
                      fill === 'light'
                        ? secondaryTextStyle(secondaryColorTone(cell.secondaryValue))
                        : localStyles.strongFillText,
                    )}
                  >
                    {cell.secondaryValueText}
                  </text>
                )}
              </g>
            ))}
          </g>
        </svg>
        {showTooltip && hovered && tooltipRows.length > 0 && (
          <Tooltip
            x={hovered.x + hovered.width / 2}
            y={hovered.y + hovered.height / 2}
            containerWidth={width}
            rows={tooltipRows}
          />
        )}
      </PlotFrame>
      {showLegend &&
        (colorBy === 'secondaryValue' ? (
          <SecondaryValueLegend labels={labels} />
        ) : (
          <Legend series={legendSeries} label={labels?.legend} />
        ))}
    </>
  );
}

// ── Layout ─────────────────────────────────────────────────────────

/** ~0.55em at 12px — same deterministic estimate as internal/layout.ts. */
const CHAR_WIDTH = 6.6;
const CELL_PAD = 8;
const SECONDARY_GRADIENT_STEPS = 5;

function resolveTreemapColorSlot(
  datum: TreemapDatum,
  index: number,
  colorBy: TreemapColorBy,
): number {
  if (colorBy !== 'id') return 0;
  if (datum.colorIndex != null) return resolveColorSlot(datum, index);

  // FNV-1a keeps a datum's palette identity stable across input reordering.
  let hash = 0x811c9dc5;
  for (let i = 0; i < datum.id.length; i++) {
    hash ^= datum.id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % SERIES_COUNT;
}

function maxAbsoluteSecondaryValue(data: readonly TreemapDatum[]): number {
  let max = 0;
  for (const datum of data) {
    if (datum.secondaryValue != null && Number.isFinite(datum.secondaryValue)) {
      max = Math.max(max, Math.abs(datum.secondaryValue));
    }
  }
  return max;
}

function secondaryColorTone(value: number | undefined): TooltipColorTone {
  if (value == null || !Number.isFinite(value) || value === 0) return 'neutral';
  return value < 0 ? 'negative' : 'positive';
}

type SecondaryFillTreatment = 'solid' | 'light' | 'gradientStart' | 'gradientEnd';

function secondaryFillColor(
  value: number | undefined,
  maxMagnitude: number,
  treatment: SecondaryFillTreatment,
): string {
  const tone = secondaryColorTone(value);
  const ratio = maxMagnitude > 0 ? Math.min(1, Math.abs(value ?? 0) / maxMagnitude) : 0;
  return secondaryToneFillColor(tone, ratio, treatment);
}

function secondaryToneFillColor(
  tone: TooltipColorTone,
  ratio: number,
  treatment: SecondaryFillTreatment,
): string {
  if (tone === 'neutral') {
    return `color-mix(in oklab, ${String(colors.bgMuted)} 65%, ${String(colors.bgBase)})`;
  }

  const [low, high] = {
    light: [14, 36],
    solid: [48, 78],
    gradientStart: [54, 84],
    gradientEnd: [26, 54],
  }[treatment];
  const strength = Math.round(low + (high - low) * ratio);
  const color = tone === 'positive' ? colors.success : colors.destructive;
  return `color-mix(in oklab, ${String(color)} ${strength}%, ${String(colors.bgBase)})`;
}

function secondaryGradientBucket(value: number | undefined, maxMagnitude: number): number {
  const tone = secondaryColorTone(value);
  if (tone === 'neutral') return 0;
  const ratio = maxMagnitude > 0 ? Math.min(1, Math.abs(value ?? 0) / maxMagnitude) : 0;
  const magnitude = Math.max(1, Math.ceil(ratio * SECONDARY_GRADIENT_STEPS));
  return tone === 'negative' ? -magnitude : magnitude;
}

function secondaryGradientId(id: string, bucket: number): string {
  return `${id}-v${bucket + SECONDARY_GRADIENT_STEPS}`;
}

function secondaryBucketFillColor(
  bucket: number,
  treatment: Extract<SecondaryFillTreatment, 'gradientStart' | 'gradientEnd'>,
): string {
  const tone = bucket === 0 ? 'neutral' : bucket < 0 ? 'negative' : 'positive';
  return secondaryToneFillColor(tone, Math.abs(bucket) / SECONDARY_GRADIENT_STEPS, treatment);
}

function secondaryStrokeColor(value: number | undefined): string {
  const tone = secondaryColorTone(value);
  if (tone === 'positive') return String(colors.success);
  if (tone === 'negative') return String(colors.destructive);
  return String(colors.borderStrong);
}

function secondaryTextStyle(tone: TooltipColorTone) {
  if (tone === 'positive') return localStyles.secondaryPositive;
  if (tone === 'negative') return localStyles.secondaryNegative;
  return localStyles.secondaryNeutral;
}

function SecondaryValueLegend({ labels }: { labels?: ChartLabels }) {
  const text = chartLabels(labels);
  const items: readonly { tone: TooltipColorTone; label: string }[] = [
    { tone: 'negative', label: text.negative },
    { tone: 'neutral', label: text.zero },
    { tone: 'positive', label: text.positive },
  ];
  return (
    <ul aria-label={text.legend} {...stylex.props(styles.legend)}>
      {items.map((item) => (
        <li key={item.tone} {...stylex.props(styles.legendItem)}>
          <span aria-hidden="true" {...stylex.props(styles.swatch, toneBg[item.tone])} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** Truncate to what fits the cell, or null when even a stub won't. */
function fitText(text: string, cellWidth: number): string | null {
  const room = Math.floor((cellWidth - CELL_PAD * 2) / CHAR_WIDTH);
  if (text.length <= room) return text;
  if (room < 4) return null;
  return `${text.slice(0, room - 1)}…`;
}

function computeCells(
  data: readonly TreemapDatum[],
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
    const secondaryValue =
      data[i].secondaryValue != null && Number.isFinite(data[i].secondaryValue)
        ? data[i].secondaryValue
        : undefined;
    const secondaryValueText =
      valueText != null && secondaryValue != null && h >= 60
        ? fitText(
            formatChartSecondaryValue(secondaryValue, formatters, {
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
      secondaryValue,
      share: total > 0 ? data[i].value / total : 0,
      label: rawLabel,
      labelText,
      valueText,
      secondaryValueText,
    });
  }
  // Stagger the enter animation by size, biggest first — matches how the
  // eye scans a treemap.
  return cells.sort((a, b) => b.width * b.height - a.width * a.height);
}
