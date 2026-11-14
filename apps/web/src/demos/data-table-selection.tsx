'use client';

import { useMemo } from 'react';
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
import { DataTable } from '@matix/components/data-table';
import { Badge } from '@matix/components/badge';
import { Button } from '@matix/components/button';
import { useRowSelection } from '@matix/components/row-selection';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './row-selection.styles';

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
  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('service', { header: 'Service' }),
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
    value: rows.filter((row) => row.getIsSelected()).map((row) => row.id),
    onValueChange: (next) => {
      table.setRowSelection(Object.fromEntries(next.map((id) => [id, true])));
    },
  });

  return (
    <div {...stylex.props(layout.wFull, layout.col, layout.gap3)}>
      <div {...stylex.props(layout.flex, layout.items_center, layout.gap2, styles.bar)}>
        <span {...stylex.props(styles.count)}>
          {selection.selected.length === 0
            ? 'Select rows — click, Shift-click, Cmd-click, or drag'
            : `${selection.selected.length} of ${rows.length} selected`}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={selection.selected.length === 0}
          onClick={selection.clear}
        >
          Clear
        </Button>
      </div>
      <DataTable table={table} selection={selection} />
    </div>
  );
}

export const DataTableSelectionCode = `import {
  rowSelectionFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { DataTable } from '@matix/components/data-table';
import { useRowSelection } from '@matix/components/row-selection';

const features = tableFeatures({ rowSelectionFeature });

function Demo() {
  const table = useTable({ features, data, columns, enableRowSelection: true });
  const rows = table.getRowModel().rows;

  // Controlled by TanStack, so rowSelection stays the source of truth.
  const selection = useRowSelection({
    rowIds: rows.map((row) => row.id),
    value: rows.filter((row) => row.getIsSelected()).map((row) => row.id),
    onValueChange: (next) => {
      table.setRowSelection(Object.fromEntries(next.map((id) => [id, true])));
    },
  });

  return <DataTable table={table} selection={selection} />;
}`;
