'use client';

import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  createPaginatedRowModel,
  rowPaginationFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { DataTable } from '@matixui/components/data-table';
import { Button } from '@matixui/components/button';
import { Input } from '@matixui/components/input';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './data-table.styles';

interface Item {
  id: number;
  name: string;
  owner: string;
}

const ITEMS: Item[] = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
  owner: ['Alice', 'Bob', 'Carol', 'Dan'][i % 4],
}));

const paginationFeatures = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

const pageColumn = createColumnHelper<typeof paginationFeatures, Item>();

export function DataTablePagination() {
  const columns = useMemo(
    () =>
      pageColumn.columns([
        pageColumn.accessor('id', { header: '#' }),
        pageColumn.accessor('name', { header: 'Name' }),
        pageColumn.accessor('owner', { header: 'Owner' }),
      ]),
    [],
  );

  const table = useTable({
    features: paginationFeatures,
    data: ITEMS,
    columns,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  // v9 exposes the selected state on `table.state`; getState() was the v8 API.
  const { pageIndex } = table.state.pagination;
  const pageCount = table.getPageCount();

  return (
    <div {...stylex.props(layout.wFull)}>
      <DataTable
        table={table}
        pagination={
          <div {...stylex.props(styles.pager)}>
            <span {...stylex.props(styles.pagerCount)}>
              Page {pageIndex + 1} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              Next
            </Button>
          </div>
        }
      />
    </div>
  );
}

export const DataTablePaginationCode = `import {
  createPaginatedRowModel,
  rowPaginationFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';

const features = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

function Demo() {
  const table = useTable({
    features,
    data,
    columns,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <DataTable
      table={table}
      pagination={
        <>
          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </Button>
        </>
      }
    />
  );
}`;

const emptyFeatures = tableFeatures({});
const emptyColumn = createColumnHelper<typeof emptyFeatures, Item>();

export function DataTableEmptyState() {
  const [query, setQuery] = useState('zzz');

  const columns = useMemo(
    () =>
      emptyColumn.columns([
        emptyColumn.accessor('name', { header: 'Name' }),
        emptyColumn.accessor('owner', { header: 'Owner' }),
      ]),
    [],
  );

  const data = useMemo(
    () => ITEMS.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  const table = useTable({ features: emptyFeatures, data, columns });

  return (
    <div {...stylex.props(layout.wFull)}>
      <DataTable
        table={table}
        toolbar={
          <Input
            placeholder="Filter items…"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            sx={styles.narrowInput}
          />
        }
        emptyState={`No items match “${query}”.`}
      />
    </div>
  );
}

export const DataTableEmptyStateCode = `// One full-width row, shown only when the row model is empty.
<DataTable table={table} emptyState={\`No items match “\${query}”.\`} />`;
