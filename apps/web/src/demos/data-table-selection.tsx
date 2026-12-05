'use client';

import { useMemo, useRef } from 'react';
import {
  columnVisibilityFeature,
  createColumnHelper,
  createSortedRowModel,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { DataTable } from '@matixui/components/data-table';
import { Badge } from '@matixui/components/badge';
import { Button } from '@matixui/components/button';
import { Checkbox } from '@matixui/components/checkbox';
import { useRowSelection } from '@matixui/components/row-selection';
import type { UseRowSelectionResult } from '@matixui/components/row-selection';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles, styles as selectStyles } from './row-selection.styles';

interface Deployment {
  id: string;
  service: string;
  env: 'production' | 'staging' | 'preview';
  status: 'Ready' | 'Building' | 'Failed';
}

const DEPLOYMENTS: Deployment[] = [
  { id: 'd1', service: 'web', env: 'production', status: 'Ready' },
  { id: 'd2', service: 'web', env: 'staging', status: 'Ready' },
  { id: 'd3', service: 'api', env: 'production', status: 'Building' },
  { id: 'd4', service: 'api', env: 'preview', status: 'Failed' },
  { id: 'd5', service: 'worker', env: 'production', status: 'Ready' },
  { id: 'd6', service: 'worker', env: 'staging', status: 'Ready' },
  { id: 'd7', service: 'docs', env: 'preview', status: 'Ready' },
];

const STATUS_VARIANT = {
  Ready: 'success',
  Building: 'info',
  Failed: 'destructive',
} as const;

// rowSelectionFeature is what holds the selection state; the hook only drives it.
const features = tableFeatures({
  columnVisibilityFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

const column = createColumnHelper<typeof features, Deployment>();

export function DataTableSelection() {
  // The columns are built once; a cell that closed over `selection` would go
  // stale, and putting it in the deps would rebuild the table every render.
  // Cells re-render whenever the selection changes, so a ref reads fresh.
  const selectionRef = useRef<UseRowSelectionResult | null>(null);

  const columns = useMemo(
    () =>
      column.columns([
        column.display({
          id: 'select',
          header: () => {
            const props = selectionRef.current?.getHeaderCheckboxProps();
            return props == null ? null : (
              <Checkbox {...props} aria-label="Select all deployments" />
            );
          },
          cell: ({ row }) => {
            const props = selectionRef.current?.getCheckboxProps(row.id);
            return props == null ? null : (
              <Checkbox {...props} aria-label={`Select ${row.original.service}`} />
            );
          },
          meta: {
            selectionCell: true,
            headerSx: selectStyles.selectCell,
            cellSx: selectStyles.selectCell,
          },
        }),
        column.accessor('service', {
          header: 'Service',
          meta: { headerSx: selectStyles.firstDataCell, cellSx: selectStyles.firstDataCell },
        }),
        column.accessor('env', { header: 'Environment' }),
        column.accessor('status', {
          header: 'Status',
          cell: (info) => (
            <Badge variant={STATUS_VARIANT[info.getValue()]} size="sm">
              {info.getValue()}
            </Badge>
          ),
        }),
        column.display({
          id: 'actions',
          header: 'Actions',
          cell: () => (
            <Button variant="ghost" size="sm">
              Redeploy
            </Button>
          ),
        }),
      ]),
    [],
  );

  const table = useTable({
    features,
    data: DEPLOYMENTS,
    columns,
    enableRowSelection: true,
  });

  const rows = table.getRowModel().rows;
  // Fully controlled by TanStack, so `table.getState().rowSelection` stays the
  // single source of truth and sorting cannot desync the selection.
  const selection = useRowSelection({
    rowIds: rows.map((row) => row.id),
    trigger: 'cell',
    value: rows.filter((row) => row.getIsSelected()).map((row) => row.id),
    onValueChange: (next) => {
      table.setRowSelection(Object.fromEntries(next.map((id) => [id, true])));
    },
  });
  selectionRef.current = selection;

  return (
    <div {...stylex.props(layout.wFull)}>
      <DataTable table={table} selection={selection} />
      {selection.selected.length > 0 && (
        <p {...stylex.props(styles.count)}>
          {selection.selected.length} of {rows.length} selected
        </p>
      )}
    </div>
  );
}

export const DataTableSelectionCode = `import { useRef } from 'react';
import { rowSelectionFeature, tableFeatures, useTable } from '@tanstack/react-table';
import { DataTable } from '@matixui/components/data-table';
import { Checkbox } from '@matixui/components/checkbox';
import { useRowSelection } from '@matixui/components/row-selection';

const features = tableFeatures({ rowSelectionFeature });

function Demo() {
  // Cells read the live selection through a ref so the columns stay stable.
  const selectionRef = useRef(null);

  const columns = useMemo(() => column.columns([
    column.display({
      id: 'select',
      // selectionCell is how the drag gestures reach a cell DataTable renders.
      meta: { selectionCell: true },
      header: () => <Checkbox {...selectionRef.current?.getHeaderCheckboxProps()} aria-label="Select all" />,
      cell: ({ row }) => <Checkbox {...selectionRef.current?.getCheckboxProps(row.id)} aria-label="Select row" />,
    }),
    column.accessor('service', { header: 'Service' }),
  ]), []);

  const table = useTable({ features, data, columns, enableRowSelection: true });
  const rows = table.getRowModel().rows;

  // Controlled by TanStack, so rowSelection stays the source of truth.
  const selection = useRowSelection({
    rowIds: rows.map((row) => row.id),
    trigger: 'cell',
    value: rows.filter((row) => row.getIsSelected()).map((row) => row.id),
    onValueChange: (next) => {
      table.setRowSelection(Object.fromEntries(next.map((id) => [id, true])));
    },
  });
  selectionRef.current = selection;

  return <DataTable table={table} selection={selection} />;
}`;
