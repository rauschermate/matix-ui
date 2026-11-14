'use client';

import { forwardRef, type ComponentProps, type ReactNode } from 'react';
import type {
  Table as TanstackTable,
  Column,
  ColumnDef,
  Row,
  RowData,
} from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Table } from '../table';
import { ChevronUpIcon, ChevronDownIcon, ChevronsUpDownIcon } from '../_icons/icons';
import { styles } from './data-table.styles';

// ── Types ──────────────────────────────────────────────────────────
// DataTable is a thin integration point for TanStack Table.
// Consumers create the table instance with useReactTable() and pass it here.
// We don't re-implement sorting, filtering, or pagination — TanStack handles it.

declare module '@tanstack/react-table' {
  // Declaration merging needs the same type parameters, used or not.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Horizontal alignment of the header and body cells. Default `start`. */
    align?: 'start' | 'center' | 'end';
    /** StyleX styles for the header cell (`<th>`) */
    headerSx?: StyleXStyles;
    /** StyleX styles for the body cells (`<td>`) */
    cellSx?: StyleXStyles;
    /** Column name for the sort button label. Defaults to a string header, then the column id. */
    label?: string;
  }
}

type NextSortDirection = 'asc' | 'desc' | 'none';

interface SortLabelInfo<TData extends RowData> {
  column: Column<TData, unknown>;
  /** Column name */
  label: string;
  /** Direction that the next click applies */
  nextDirection: NextSortDirection;
}

type DataTableTableProps = Omit<ComponentProps<typeof Table>, 'children'>;

interface DataTableProps<TData extends RowData> {
  /** TanStack Table instance created by the consumer via useReactTable() */
  table: TanstackTable<TData>;
  /** Slot for toolbar content (search, filters, column visibility toggles) */
  toolbar?: ReactNode;
  /** Slot for pagination controls */
  pagination?: ReactNode;
  /**
   * Escape hatch: replaces the default `<Table.Body>` with your own body
   * built from the row model — e.g. a virtualized subset (design doc §13).
   * Header, toolbar, and pagination render unchanged.
   */
  renderBody?: (rows: Row<TData>[]) => ReactNode;
  /** Content for the single full-width row that shows when the table has no rows */
  emptyState?: ReactNode;
  /** Props passed to the inner `Table`, for example `contained={false}` */
  tableProps?: DataTableTableProps;
  /** Text for the accessible label of each sort button. Default: `Sort by {label}, {direction}`. */
  sortLabel?: (info: SortLabelInfo<TData>) => string;
  /** StyleX style override for the root container */
  sx?: StyleXStyles;
}

// ── Sort Icon ──────────────────────────────────────────────────────

function SortIcon({ direction }: { direction: 'asc' | 'desc' | false }) {
  if (!direction) return <ChevronsUpDownIcon size={14} />;
  if (direction === 'asc') return <ChevronUpIcon size={14} />;
  return <ChevronDownIcon size={14} />;
}

function defaultSortLabel<TData extends RowData>({ label, nextDirection }: SortLabelInfo<TData>) {
  if (nextDirection === 'none') return `${label}, remove sorting`;
  return `Sort by ${label}, ${nextDirection === 'asc' ? 'ascending' : 'descending'}`;
}

function columnLabel<TData extends RowData>(column: Column<TData, unknown>) {
  const { header, meta } = column.columnDef;
  if (meta?.label) return meta.label;
  return typeof header === 'string' ? header : column.id;
}

const alignStyles = {
  start: undefined,
  center: styles.alignCenter,
  end: styles.alignEnd,
} as const;

const sortAlignStyles = {
  start: undefined,
  center: styles.sortCenter,
  end: styles.sortEnd,
} as const;

// ── Component ──────────────────────────────────────────────────────

function DataTableInner<TData extends RowData>(
  {
    table,
    toolbar,
    pagination,
    renderBody,
    emptyState,
    tableProps,
    sortLabel = defaultSortLabel,
    sx: overrideSx,
  }: DataTableProps<TData>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const rows = table.getRowModel().rows;
  const customBody = renderBody?.(rows);

  return (
    <div ref={ref} {...stylex.props(styles.root, overrideSx)}>
      {toolbar != null && <div {...stylex.props(styles.toolbar)}>{toolbar}</div>}

      <Table headerVariant="plain" {...tableProps}>
        <Table.Head>
          {table.getHeaderGroups().map((headerGroup) => (
            <Table.Row key={headerGroup.id} hoverable={false}>
              {headerGroup.headers.map((header) => {
                const { column } = header;
                const meta = column.columnDef.meta;
                const align = meta?.align ?? 'start';
                const canSort = column.getCanSort();
                const sorted = column.getIsSorted();
                const nextOrder = column.getNextSortingOrder();
                return (
                  <Table.Header
                    key={header.id}
                    colSpan={header.colSpan}
                    sortable={canSort}
                    aria-sort={
                      !canSort
                        ? undefined
                        : sorted === 'asc'
                          ? 'ascending'
                          : sorted === 'desc'
                            ? 'descending'
                            : 'none'
                    }
                    sx={[alignStyles[align], meta?.headerSx]}
                  >
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        type="button"
                        onClick={column.getToggleSortingHandler()}
                        aria-label={sortLabel({
                          column,
                          label: columnLabel(column),
                          nextDirection: nextOrder || 'none',
                        })}
                        {...stylex.props(styles.sortButton, sortAlignStyles[align])}
                      >
                        {flexRender(column.columnDef.header, header.getContext())}
                        <span {...stylex.props(styles.sortIcon)}>
                          <SortIcon direction={sorted} />
                        </span>
                      </button>
                    ) : (
                      flexRender(column.columnDef.header, header.getContext())
                    )}
                  </Table.Header>
                );
              })}
            </Table.Row>
          ))}
        </Table.Head>
        {customBody !== undefined ? (
          customBody
        ) : (
          <Table.Body>
            {rows.length === 0 && emptyState != null ? (
              <Table.Row hoverable={false}>
                <Table.Cell colSpan={table.getVisibleLeafColumns().length} sx={styles.empty}>
                  {emptyState}
                </Table.Cell>
              </Table.Row>
            ) : (
              rows.map((row) => (
                <Table.Row key={row.id} selected={row.getIsSelected()}>
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta;
                    return (
                      <Table.Cell
                        key={cell.id}
                        sx={[alignStyles[meta?.align ?? 'start'], meta?.cellSx]}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </Table.Cell>
                    );
                  })}
                </Table.Row>
              ))
            )}
          </Table.Body>
        )}
      </Table>

      {pagination != null && <div {...stylex.props(styles.pagination)}>{pagination}</div>}
    </div>
  );
}

// TypeScript + forwardRef with generics requires this pattern
export const DataTable = forwardRef(DataTableInner) as <TData extends RowData>(
  props: DataTableProps<TData> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => React.ReactElement;

// Re-export ColumnDef for convenience
export type { ColumnDef, DataTableProps, SortLabelInfo };
