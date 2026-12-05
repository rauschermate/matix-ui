'use client';

import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type SortingState,
} from '@tanstack/react-table';
import { DataTable } from '@matixui/components/data-table';
import { Badge } from '@matixui/components/badge';
import { Input } from '@matixui/components/input';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { styles } from './data-table.styles';

// TanStack v9 makes features opt-in per table; this set covers the sorting the
// demos below show off.
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

type Features = typeof features;

interface User {
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
  status: 'Active' | 'Invited' | 'Suspended';
}

const USERS: User[] = [
  { name: 'Alice Chen', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { name: 'Bob Martinez', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { name: 'Carol Singh', email: 'carol@example.com', role: 'Viewer', status: 'Invited' },
  { name: 'Dan Park', email: 'dan@example.com', role: 'Editor', status: 'Suspended' },
  { name: 'Eva Nguyen', email: 'eva@example.com', role: 'Viewer', status: 'Active' },
];

const columnHelper = createColumnHelper<Features, User>();

export function DataTableDefault() {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('name', { header: 'Name' }),
        columnHelper.accessor('email', { header: 'Email' }),
        columnHelper.accessor('role', { header: 'Role' }),
        columnHelper.accessor('status', {
          header: 'Status',
          cell: (info) => {
            const status = info.getValue();
            const variant =
              status === 'Active' ? 'success' : status === 'Invited' ? 'info' : 'destructive';
            return (
              <Badge variant={variant} size="sm">
                {status}
              </Badge>
            );
          },
        }),
      ]),
    [],
  );

  const table = useTable({
    features,
    data: USERS,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
  });

  return <DataTable table={table} />;
}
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

export function DataTableWithToolbar() {
  const [globalFilter, setGlobalFilter] = useState('');

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('name', { header: 'Name' }),
        columnHelper.accessor('email', { header: 'Email' }),
        columnHelper.accessor('role', { header: 'Role' }),
      ]),
    [],
  );

  const filtered = useMemo(() => {
    if (!globalFilter) return USERS;
    const q = globalFilter.toLowerCase();
    return USERS.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [globalFilter]);

  const table = useTable({ features, data: filtered, columns });

  return (
    <DataTable
      table={table}
      toolbar={
        <Input
          aria-label="Search users"
          placeholder="Search users…"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.currentTarget.value)}
          sx={styles.narrowInput}
        />
      }
      pagination={
        <div {...stylex.props(styles.pager)}>
          <span {...stylex.props(styles.pagerCount)}>
            {filtered.length} of {USERS.length}
          </span>
          <Button variant="outline" size="sm">
            Previous
          </Button>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </div>
      }
    />
  );
}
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

interface Order {
  id: string;
  customer: string;
  total: number;
}

const ORDERS: Order[] = [
  { id: '#1042', customer: 'Alice Chen', total: 129.5 },
  { id: '#1043', customer: 'Bob Martinez', total: 18 },
  { id: '#1044', customer: 'Carol Singh', total: 74.25 },
];

const orderHelper = createColumnHelper<Features, Order>();

export function DataTableAlignment() {
  const [query, setQuery] = useState('');
  const columns = useMemo(
    () =>
      orderHelper.columns([
        orderHelper.accessor('id', { header: 'Order' }),
        orderHelper.accessor('customer', { header: 'Customer' }),
        orderHelper.accessor('total', {
          header: 'Total',
          sortDescFirst: false,
          meta: { align: 'end' },
          cell: (info) => `$${info.getValue().toFixed(2)}`,
        }),
      ]),
    [],
  );
  const data = useMemo(
    () => ORDERS.filter((o) => o.customer.toLowerCase().includes(query.toLowerCase())),
    [query],
  );
  const table = useTable({ features, data, columns });

  return (
    <DataTable
      table={table}
      toolbar={
        <Input
          aria-label="Filter customers"
          placeholder="Filter customers…"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          sx={styles.narrowInput}
        />
      }
      emptyState={`No orders match "${query}".`}
    />
  );
}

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
