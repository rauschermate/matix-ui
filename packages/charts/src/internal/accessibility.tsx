'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  formatChartCategory,
  formatChartSecondaryValue,
  formatChartValue,
  formatChartX,
  formatValue,
} from '../core/format';
import type { ChartDatum, ChartFormatters, ChartSeries } from '../core/types';
import { styles } from './chart.styles';

const AUTO_TABLE_MAX_ROWS = 20;
const AUTO_TABLE_MAX_CELLS = 100;

interface ChartAccessibilityOptions {
  label?: string;
  fallbackLabel: string;
  showLabel?: boolean;
  description?: string;
  describedBy?: string;
  accessibleData?: ReactNode;
  generatedData?: ReactNode;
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
export function useChartAccessibility({
  label,
  fallbackLabel,
  showLabel = false,
  description,
  describedBy,
  accessibleData,
  generatedData,
}: ChartAccessibilityOptions): ChartAccessibilityResult {
  const titleId = useId();
  const descriptionId = useId();
  const dataId = useId();
  const hasVisibleTitle = Boolean(showLabel && label);
  const dataContent = accessibleData === undefined ? generatedData : accessibleData;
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
      <caption>Data for {caption}</caption>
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
  secondaryValueLabel?: string,
): ReactNode {
  const visible = data.filter((datum) => Number.isFinite(datum.value) && datum.value > 0);
  const hasSecondaryValue = secondaryValueLabel != null;
  if (!shouldGenerateTable(visible.length, hasSecondaryValue ? 3 : 2)) return undefined;

  return (
    <AccessibleDataTable
      caption={caption}
      columns={
        hasSecondaryValue ? ['Category', 'Value', secondaryValueLabel] : ['Category', 'Value']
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
              : 'No value.',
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
): ReactNode {
  const rowCount = series.reduce((count, item) => count + item.data.length, 0);
  if (!shouldGenerateTable(rowCount, 3)) return undefined;

  return (
    <AccessibleDataTable
      caption={caption}
      columns={['Series', 'X', 'Value']}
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
            ? 'No value'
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

export function matrixAccessibleData({
  caption,
  rowHeader,
  rowLabels,
  series,
  formatters,
}: {
  caption: string;
  rowHeader: string;
  rowLabels: readonly string[];
  series: readonly { id: string; label?: string; data: readonly (number | null)[] }[];
  formatters?: ChartFormatters;
}): ReactNode {
  if (!shouldGenerateTable(rowLabels.length, series.length + 1)) return undefined;

  return (
    <AccessibleDataTable
      caption={caption}
      columns={[
        rowHeader,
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
            ? 'No value'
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
}: AccessibleDataTableProps): ReactNode {
  if (!shouldGenerateTable(rows.length, columns.length)) return undefined;
  return <AccessibleDataTable caption={caption} columns={columns} rows={rows} />;
}

function shouldGenerateTable(rowCount: number, columnCount: number): boolean {
  return (
    rowCount > 0 &&
    rowCount <= AUTO_TABLE_MAX_ROWS &&
    rowCount * columnCount <= AUTO_TABLE_MAX_CELLS
  );
}
