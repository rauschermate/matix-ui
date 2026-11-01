'use client';

import { forwardRef, type ReactNode } from 'react';
import type { Table as TanstackTable, ColumnDef, Row, RowData } from '@tanstack/react-table';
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
  /** StyleX style override for the root container */
  sx?: StyleXStyles;
}

// ── Sort Icon ──────────────────────────────────────────────────────

function SortIcon({ direction }: { direction: 'asc' | 'desc' | false }) {
  if (!direction) return <ChevronsUpDownIcon size={14} />;
  if (direction === 'asc') return <ChevronUpIcon size={14} />;
  return <ChevronDownIcon size={14} />;
}

// ── Component ──────────────────────────────────────────────────────

function DataTableInner<TData extends RowData>(
  { table, toolbar, pagination, renderBody, sx: overrideSx }: DataTableProps<TData>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  return (
    <div ref={ref} {...stylex.props(styles.root, overrideSx)}>
      {toolbar != null && <div {...stylex.props(styles.toolbar)}>{toolbar}</div>}

      <Table>
        <Table.Head>
          {table.getHeaderGroups().map((headerGroup) => (
            <Table.Row key={headerGroup.id} hoverable={false}>
              {headerGroup.headers.map((header) => (
                <Table.Header
                  key={header.id}
                  colSpan={header.colSpan}
                  sortable={header.column.getCanSort()}
                  aria-sort={
                    header.column.getIsSorted() === 'asc'
                      ? 'ascending'
                      : header.column.getIsSorted() === 'desc'
                        ? 'descending'
                        : undefined
                  }
                >
                  {header.isPlaceholder ? null : header.column.getCanSort() ? (
                    <button
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      {...stylex.props(styles.sortButton)}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      <span {...stylex.props(styles.sortIcon)}>
                        <SortIcon direction={header.column.getIsSorted()} />
                      </span>
                    </button>
                  ) : (
                    flexRender(header.column.columnDef.header, header.getContext())
                  )}
                </Table.Header>
              ))}
            </Table.Row>
          ))}
        </Table.Head>
        {renderBody ? (
          renderBody(table.getRowModel().rows)
        ) : (
          <Table.Body>
            {table.getRowModel().rows.map((row) => (
              <Table.Row key={row.id} selected={row.getIsSelected()}>
                {row.getVisibleCells().map((cell) => (
                  <Table.Cell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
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
export type { ColumnDef };
