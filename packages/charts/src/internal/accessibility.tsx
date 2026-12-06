'use client';

import { useId, useMemo } from 'react';
import type { ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  formatChartCategory,
  formatChartSecondaryValue,
  formatChartValue,
  formatChartX,
  formatValue,
} from '../core/format';
import type { ChartDatum, ChartFormatters, ChartLabels, ChartSeries } from '../core/types';
import { styles } from './chart.styles';

const AUTO_TABLE_MAX_ROWS = 20;
const AUTO_TABLE_MAX_CELLS = 100;

const DEFAULT_LABELS = {
  legend: 'Chart legend',
  tableCaption: (label: string) => `Data for ${label}`,
  category: 'Category',
  value: 'Value',
  series: 'Series',
  x: 'X',
  noValue: 'No value',
  source: 'Source',
  target: 'Target',
  metric: 'Metric',
  negative: 'Negative',
  zero: 'Zero',
  positive: 'Positive',
} satisfies Required<ChartLabels>;

export function chartLabels(labels: ChartLabels | undefined): Required<ChartLabels> {
  return labels ? { ...DEFAULT_LABELS, ...labels } : DEFAULT_LABELS;
}

interface ChartAccessibilityOptions<A extends unknown[]> {
  label?: string;
  fallbackLabel: string;
  showLabel?: boolean;
  description?: string;
  describedBy?: string;
  accessibleData?: ReactNode;
  /**
   * A pure, module-level table generator and its arguments. The arguments are
   * the memo dependencies, so the generator must read nothing else.
   */
  generatedData: readonly [(...args: A) => ReactNode, ...A];
}

interface ChartAccessibilityResult {
  hasVisibleTitle: boolean;
  titleId: string;
  ariaLabel?: string;
  labelledById?: string;
  describedById?: string;
  content: ReactNode;
}

/**
 * Shared chart semantics. A chart stays one image target; richer data lives
 * in a visually hidden native representation or in consumer-owned content.
 */
export function useChartAccessibility<A extends unknown[]>({
  label,
  fallbackLabel,
  showLabel = false,
  description,
  describedBy,
  accessibleData,
  generatedData,
}: ChartAccessibilityOptions<A>): ChartAccessibilityResult {
  const titleId = useId();
  const descriptionId = useId();
  const dataId = useId();
  const hasVisibleTitle = Boolean(showLabel && label);
  const generate = accessibleData === undefined;
  const [generator, ...args] = generatedData;
  const generated = useMemo(
    () => (generate ? generator(...(args as A)) : undefined),
    [generate, ...generatedData],
  );
  const dataContent = generate ? generated : accessibleData;
  const hasDataContent = dataContent != null && dataContent !== false;
  const describedById = joinIds(
    description ? descriptionId : undefined,
    hasDataContent ? dataId : undefined,
    describedBy,
  );

  return {
    hasVisibleTitle,
    titleId,
    ariaLabel: hasVisibleTitle ? undefined : (label ?? fallbackLabel),
    labelledById: hasVisibleTitle ? titleId : undefined,
    describedById,
    content:
      description || hasDataContent ? (
        <div {...stylex.props(styles.visuallyHidden)}>
          {description && <p id={descriptionId}>{description}</p>}
          {hasDataContent && <div id={dataId}>{dataContent}</div>}
        </div>
      ) : null,
  };
}

function joinIds(...ids: Array<string | undefined>): string | undefined {
  const joined = ids.filter(Boolean).join(' ');
  return joined || undefined;
}

interface AccessibleDataTableProps {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly ReactNode[])[];
}

/** Native table kept in the accessibility tree, never in the visual layout. */
export function AccessibleDataTable({ caption, columns, rows }: AccessibleDataTableProps) {
  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={index} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) =>
              cellIndex === 0 ? (
                <th key={cellIndex} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={cellIndex}>{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function categoricalAccessibleData(
  data: readonly (ChartDatum & { secondaryValue?: number })[],
  caption: string,
  formatters?: ChartFormatters,
  labels?: ChartLabels,
  secondaryValueLabel?: string,
): ReactNode {
  const text = chartLabels(labels);
  const visible = data.filter((datum) => Number.isFinite(datum.value) && datum.value > 0);
  const hasSecondaryValue = secondaryValueLabel != null;
  if (!shouldGenerateTable(visible.length, hasSecondaryValue ? 3 : 2)) return undefined;

  return (
    <AccessibleDataTable
      caption={text.tableCaption(caption)}
      columns={
        hasSecondaryValue
          ? [text.category, text.value, secondaryValueLabel]
          : [text.category, text.value]
      }
      rows={visible.map((datum, index) => {
        const row = [
          `${formatChartCategory(datum.label ?? datum.id, formatters, { location: 'accessibility', index })}:`,
          `${formatChartValue(datum.value, formatters, {
            location: 'accessibility',
            seriesId: datum.id,
            index,
          })}.`,
        ];
        if (hasSecondaryValue) {
          row.push(
            datum.secondaryValue != null && Number.isFinite(datum.secondaryValue)
              ? `${formatChartSecondaryValue(datum.secondaryValue, formatters, {
                  location: 'accessibility',
                  seriesId: datum.id,
                  index,
                })}.`
              : `${text.noValue}.`,
          );
        }
        return row;
      })}
    />
  );
}

export function seriesAccessibleData(
  series: readonly ChartSeries[],
  caption: string,
  formatters?: ChartFormatters,
  labels?: ChartLabels,
): ReactNode {
  const text = chartLabels(labels);
  const rowCount = series.reduce((count, item) => count + item.data.length, 0);
  if (!shouldGenerateTable(rowCount, 3)) return undefined;

  return (
    <AccessibleDataTable
      caption={text.tableCaption(caption)}
      columns={[text.series, text.x, text.value]}
      rows={series.flatMap((item) =>
        item.data.map((point, index) => [
          `${formatChartCategory(item.label ?? item.id, formatters, {
            location: 'accessibility',
            seriesId: item.id,
            index,
          })}:`,
          typeof point.x === 'string'
            ? formatChartCategory(point.x, formatters, {
                location: 'accessibility',
                axis: 'x',
                seriesId: item.id,
                index,
              })
            : formatChartX(
                point.x,
                formatters,
                { location: 'accessibility', axis: 'x', seriesId: item.id, index },
                (value) => (value instanceof Date ? value.toLocaleString() : formatValue(value)),
              ),
          point.y == null
            ? text.noValue
            : `${formatChartValue(point.y, formatters, {
                location: 'accessibility',
                seriesId: item.id,
                index,
              })}.`,
        ]),
      )}
    />
  );
}

export function matrixAccessibleData(
  rowHeader: 'category' | 'metric',
  rowLabels: readonly string[],
  series: readonly { id: string; label?: string; data: readonly (number | null)[] }[],
  caption: string,
  formatters?: ChartFormatters,
  labels?: ChartLabels,
): ReactNode {
  if (!shouldGenerateTable(rowLabels.length, series.length + 1)) return undefined;
  const text = chartLabels(labels);

  return (
    <AccessibleDataTable
      caption={text.tableCaption(caption)}
      columns={[
        text[rowHeader],
        ...series.map(
          (item, index) =>
            `${formatChartCategory(item.label ?? item.id, formatters, {
              location: 'accessibility',
              seriesId: item.id,
              index,
            })} values`,
        ),
      ]}
      rows={rowLabels.map((rowLabel, rowIndex) => [
        `${formatChartCategory(rowLabel, formatters, {
          location: 'accessibility',
          index: rowIndex,
        })}:`,
        ...series.map((item) => {
          const value = item.data[rowIndex];
          return value == null
            ? text.noValue
            : `${formatChartValue(value, formatters, {
                location: 'accessibility',
                seriesId: item.id,
                index: rowIndex,
              })}.`;
        }),
      ])}
    />
  );
}

export function rowsAccessibleData({
  caption,
  columns,
  rows,
  labels,
}: AccessibleDataTableProps & { labels?: ChartLabels }): ReactNode {
  if (!shouldGenerateTable(rows.length, columns.length)) return undefined;
  return (
    <AccessibleDataTable
      caption={chartLabels(labels).tableCaption(caption)}
      columns={columns}
      rows={rows}
    />
  );
}

function shouldGenerateTable(rowCount: number, columnCount: number): boolean {
  return (
    rowCount > 0 &&
    rowCount <= AUTO_TABLE_MAX_ROWS &&
    rowCount * columnCount <= AUTO_TABLE_MAX_CELLS
  );
}
