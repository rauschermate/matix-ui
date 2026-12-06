export const DataTableDefaultCode = `import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { DataTable } from '@matixui/components/data-table';
import { Badge } from '@matixui/components/badge';

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

const columnHelper = createColumnHelper();
const data = [
  { name: 'Alice Chen', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  // ...
];

function Demo() {
  const [sorting, setSorting] = useState([]);
  const columns = useMemo(() => [
    columnHelper.accessor('name', { header: 'Name' }),
    columnHelper.accessor('email', { header: 'Email' }),
    columnHelper.accessor('role', { header: 'Role' }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: (info) => <Badge size="sm">{info.getValue()}</Badge>,
    }),
  ], []);

  const table = useTable({
    features,
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
  });

  return <DataTable table={table} />;
}`;

export const DataTableWithToolbarCode = `import { DataTable } from '@matixui/components/data-table';
import { Input } from '@matixui/components/input';
import { Button } from '@matixui/components/button';
import { styles } from './data-table.styles';
import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

const layout = stylex.create({
  row: { display: 'flex', gap: spacing['2'] },
});

<DataTable
  table={table}
  toolbar={<Input aria-label="Search users" placeholder="Search users…" />}
  pagination={
    <div {...stylex.props(layout.row)}>
      <Button variant="outline" size="sm">Previous</Button>
      <Button variant="outline" size="sm">Next</Button>
    </div>
  }
/>`;

export const DataTableAlignmentCode = `const columns = [
  orderHelper.accessor('id', { header: 'Order' }),
  orderHelper.accessor('customer', { header: 'Customer' }),
  orderHelper.accessor('total', {
    header: 'Total',
    sortDescFirst: false,
    meta: { align: 'end' },
    cell: (info) => \`$\${info.getValue().toFixed(2)}\`,
  }),
];

<DataTable table={table} toolbar={<Input aria-label="Filter customers" placeholder="Filter customers…" />} emptyState="No orders match." />`;
