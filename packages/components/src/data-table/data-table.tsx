'use client';

import { forwardRef, type ComponentProps, type ReactNode } from 'react';
import type {
  Cell,
  CellData,
  Column,
  ColumnDef,
  Row,
  RowData,
  SortDirection,
  Table as TanstackTable,
  TableFeatures,
} from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Table } from '../table';
import type { UseRowSelectionResult } from '../row-selection';
import { ChevronUpIcon, ChevronDownIcon, ChevronsUpDownIcon } from '../_icons/icons';
import { styles } from './data-table.styles';

// ── Types ──────────────────────────────────────────────────────────
// DataTable is a thin integration point for TanStack Table.
// Consumers create the table instance with useTable() and pass it here.
// We don't re-implement sorting, filtering, or pagination — TanStack handles it.

/** Per-column presentation options that DataTable reads from `columnDef.meta`. */
interface DataTableColumnMeta {
  /** Horizontal alignment of the header and body cells. Default `start`. */
  align?: 'start' | 'center' | 'end';
  /** StyleX styles for the header cell (`<th>`) */
  headerSx?: StyleXStyles;
  /** StyleX styles for the body cells (`<td>`) */
  cellSx?: StyleXStyles;
  /** Column name for the sort button label. Defaults to a string header, then the column id. */
  label?: string;
  /**
   * Marks the column that holds the row checkboxes. `DataTable` renders the
   * cells itself, so this is how the selection gestures reach them when
   * `useRowSelection` runs with `trigger: 'cell'`.
   */
  selectionCell?: boolean;
}

declare module '@tanstack/react-table' {
  // Declaration merging needs the same type parameters, used or not.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
    TValue extends CellData = CellData,
  > extends DataTableColumnMeta {}
}

// Sorting, column visibility and row selection are opt-in features in TanStack
// v9, so their methods are absent from the instance types when a consumer's
// feature set omits them. DataTable reads each through an all-optional view and
// falls back to the core API that is always present.
//
// The cast is load-bearing: every property of these views is optional, so when
// the feature is compiled out TypeScript's weak-type check rejects the plain
// upcast for having no properties in common. Optionality is what keeps the call
// sites honest — each one goes through `?.()` and a fallback.
function featureView<T>(instance: object): T {
  return instance as T;
}

interface SortingColumn {
  getCanSort?: () => boolean;
  getIsSorted?: () => false | SortDirection;
  getNextSortingOrder?: (multi?: boolean) => SortDirection | false;
  getToggleSortingHandler?: () => undefined | ((event: unknown) => void);
}

interface SelectableRow {
  getIsSelected?: () => boolean;
}

interface VisibilityRow<TFeatures extends TableFeatures, TData extends RowData> {
  getVisibleCells?: () => Cell<TFeatures, TData, unknown>[];
}

interface VisibilityTable<TFeatures extends TableFeatures, TData extends RowData> {
  getVisibleLeafColumns?: () => Column<TFeatures, TData, unknown>[];
}

// `columnDef.meta` resolves through TanStack's ExtractColumnMeta conditional,
// which stays deferred while TFeatures is still a type parameter. The
// declaration merging above is what fixes the shape, so read it back here.
function metaOf(columnDef: { meta?: unknown }): DataTableColumnMeta | undefined {
  return columnDef.meta as DataTableColumnMeta | undefined;
}

type NextSortDirection = 'asc' | 'desc' | 'none';

interface SortLabelInfo<TFeatures extends TableFeatures, TData extends RowData> {
  column: Column<TFeatures, TData, unknown>;
  /** Column name */
  label: string;
  /** Direction that the next click applies */
  nextDirection: NextSortDirection;
}

type DataTableTableProps = Omit<ComponentProps<typeof Table>, 'children'>;

interface DataTableProps<TFeatures extends TableFeatures, TData extends RowData> {
  /** TanStack Table instance created by the consumer via useTable() */
  table: TanstackTable<TFeatures, TData>;
  /** Slot for toolbar content (search, filters, column visibility toggles) */
  toolbar?: ReactNode;
  /** Slot for pagination controls */
  pagination?: ReactNode;
  /**
   * Escape hatch: replaces the default `<Table.Body>` with your own body
   * built from the row model — e.g. a virtualized subset (design doc §13).
   * Header, toolbar, and pagination render unchanged.
   */
  renderBody?: (rows: Row<TFeatures, TData>[]) => ReactNode;
  /** Content for the single full-width row that shows when the table has no rows */
  emptyState?: ReactNode;
  /** Props passed to the inner `Table`, for example `contained={false}` */
  tableProps?: DataTableTableProps;
  /** Text for the accessible label of each sort button. Default: `Sort by {label}, {direction}`. */
  sortLabel?: (info: SortLabelInfo<TFeatures, TData>) => string;
  /**
   * Result of `useRowSelection()`, which adds row multi-select. Passed in
   * rather than created here so a table without selection does not carry the
   * interaction code, and so the selection state stays the consumer's — wire
   * it to `rowSelectionFeature` or hold it yourself.
   */
  selection?: UseRowSelectionResult;
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: DataTableIcons;
  /** StyleX style override for the root container */
  sx?: StyleXStyles;
}

// ── Sort Icon ──────────────────────────────────────────────────────

interface DataTableIcons {
  sortAscending?: ReactNode;
  sortDescending?: ReactNode;
  unsorted?: ReactNode;
}

function SortIcon({
  direction,
  icons,
}: {
  direction: 'asc' | 'desc' | false;
  icons?: DataTableIcons;
}) {
  if (!direction) return icons?.unsorted ?? <ChevronsUpDownIcon size={14} />;
  if (direction === 'asc') return icons?.sortAscending ?? <ChevronUpIcon size={14} />;
  return icons?.sortDescending ?? <ChevronDownIcon size={14} />;
}

function defaultSortLabel<TFeatures extends TableFeatures, TData extends RowData>({
  label,
  nextDirection,
}: SortLabelInfo<TFeatures, TData>) {
  if (nextDirection === 'none') return `${label}, remove sorting`;
  return `Sort by ${label}, ${nextDirection === 'asc' ? 'ascending' : 'descending'}`;
}

function columnLabel<TFeatures extends TableFeatures, TData extends RowData>(
  column: Column<TFeatures, TData, unknown>,
) {
  const { header } = column.columnDef;
  const meta = metaOf(column.columnDef);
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

function DataTableInner<TFeatures extends TableFeatures, TData extends RowData>(
  {
    table,
    toolbar,
    pagination,
    renderBody,
    emptyState,
    tableProps,
    sortLabel = defaultSortLabel,
    selection,
    icons,
    sx: overrideSx,
  }: DataTableProps<TFeatures, TData>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const rows = table.getRowModel().rows;
  const customBody = renderBody?.(rows);
  const visibilityTable = featureView<VisibilityTable<TFeatures, TData>>(table);
  const leafColumnCount = (visibilityTable.getVisibleLeafColumns?.() ?? table.getAllLeafColumns())
    .length;

  return (
    <div ref={ref} {...stylex.props(styles.root, overrideSx)}>
      {toolbar != null && <div {...stylex.props(styles.toolbar)}>{toolbar}</div>}

      <Table {...selection?.getTableProps()} {...tableProps}>
        <Table.Head>
          {table.getHeaderGroups().map((headerGroup) => (
            <Table.Row key={headerGroup.id} hoverable={false}>
              {headerGroup.headers.map((header) => {
                const { column } = header;
                const meta = metaOf(column.columnDef);
                const align = meta?.align ?? 'start';
                const sorting = featureView<SortingColumn>(column);
                const canSort = sorting.getCanSort?.() ?? false;
                const sorted = sorting.getIsSorted?.() ?? false;
                const nextOrder = sorting.getNextSortingOrder?.() ?? false;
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
                        onClick={sorting.getToggleSortingHandler?.()}
                        aria-label={sortLabel({
                          column,
                          label: columnLabel(column),
                          nextDirection: nextOrder || 'none',
                        })}
                        {...stylex.props(styles.sortButton, sortAlignStyles[align])}
                      >
                        {flexRender(column.columnDef.header, header.getContext())}
                        <span {...stylex.props(styles.sortIcon)}>
                          <SortIcon direction={sorted} icons={icons} />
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
                <Table.Cell colSpan={leafColumnCount} sx={styles.empty}>
                  {emptyState}
                </Table.Cell>
              </Table.Row>
            ) : (
              rows.map((row) => {
                const selectable = featureView<SelectableRow>(row);
                const visibilityRow = featureView<VisibilityRow<TFeatures, TData>>(row);
                const cells = visibilityRow.getVisibleCells?.() ?? row.getAllCells();
                return (
                  <Table.Row
                    key={row.id}
                    selected={selectable.getIsSelected?.() ?? false}
                    {...selection?.getRowProps(row.id)}
                  >
                    {cells.map((cell) => {
                      const meta = metaOf(cell.column.columnDef);
                      const alignSx = alignStyles[meta?.align ?? 'start'];
                      return (
                        <Table.Cell
                          key={cell.id}
                          sx={meta?.cellSx === undefined ? alignSx : [alignSx, meta.cellSx]}
                          {...(meta?.selectionCell === true
                            ? selection?.getSelectionCellProps(row.id)
                            : undefined)}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </Table.Cell>
                      );
                    })}
                  </Table.Row>
                );
              })
            )}
          </Table.Body>
        )}
      </Table>

      {pagination != null && <div {...stylex.props(styles.pagination)}>{pagination}</div>}
    </div>
  );
}

// TypeScript + forwardRef with generics requires this pattern
export const DataTable = forwardRef(DataTableInner) as <
  TFeatures extends TableFeatures,
  TData extends RowData,
>(
  props: DataTableProps<TFeatures, TData> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => React.ReactElement;

// Re-export ColumnDef for convenience
export type { ColumnDef, DataTableColumnMeta, DataTableProps, SortLabelInfo };
