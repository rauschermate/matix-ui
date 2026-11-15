import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import {
  columnVisibilityFeature,
  createSortedRowModel,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { fireEvent } from '@testing-library/react';
import { useRowSelection } from '../row-selection';
import { flexRender } from '@tanstack/react-table';
import { DataTable } from './data-table';
import { Table } from '../table';

const probe = stylex.create({
  start: { textAlign: 'start' },
  end: { textAlign: 'end' },
});

interface Person {
  id: number;
  name: string;
  role: string;
  status: string;
}

const data: Person[] = [
  { id: 1, name: 'Alice', role: 'Engineer', status: 'Active' },
  { id: 2, name: 'Bob', role: 'Designer', status: 'Inactive' },
  { id: 3, name: 'Carol', role: 'Manager', status: 'Active' },
];

// Features are opt-in per table in TanStack v9. `plainFeatures` covers the
// tables that never sort, which also exercises DataTable's fallback to the
// core row API when the sorting methods are absent.
const features = tableFeatures({
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});
const plainFeatures = tableFeatures({ columnVisibilityFeature });

type Features = typeof features;
type PlainFeatures = typeof plainFeatures;

const columns: ColumnDef<Features, Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'role', header: 'Role' },
  { accessorKey: 'status', header: 'Status' },
];

const plainColumns: ColumnDef<PlainFeatures, Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'role', header: 'Role' },
  { accessorKey: 'status', header: 'Status' },
];

function SortingDataTable() {
  const table = useTable({ features, data, columns });
  return <DataTable table={table} />;
}

function PlainDataTable() {
  const table = useTable({ features: plainFeatures, data, columns: plainColumns });
  return <DataTable table={table} />;
}

function TestDataTable({ sorting = false }: { sorting?: boolean }) {
  return sorting ? <SortingDataTable /> : <PlainDataTable />;
}

describe('DataTable', () => {
  it('renders without crashing', () => {
    render(<TestDataTable />);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<TestDataTable />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders column headers', () => {
    render(<TestDataTable />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Role')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('renders all rows', () => {
    render(<TestDataTable />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('Carol')).toBeInTheDocument();
  });

  it('renders with toolbar slot', () => {
    function WithToolbar() {
      const t = useTable({ features, data, columns });
      return <DataTable table={t} toolbar={<div>Search bar</div>} />;
    }
    render(<WithToolbar />);
    expect(screen.getByText('Search bar')).toBeInTheDocument();
  });

  it('renders with pagination slot', () => {
    function WithPagination() {
      const t = useTable({ features, data, columns });
      return <DataTable table={t} pagination={<div>Page 1 of 3</div>} />;
    }
    render(<WithPagination />);
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
  });

  it('renders a virtualized subset via renderBody with per-row transforms', () => {
    const ROW_HEIGHT = 40;
    const manyRows: Person[] = Array.from({ length: 200 }, (_, i) => ({
      id: i,
      name: `Person ${i}`,
      role: 'Engineer',
      status: 'Active',
    }));
    // Fake virtualizer output: a window of 10 rows starting at index 20
    const virtualItems = Array.from({ length: 10 }, (_, i) => ({
      index: 20 + i,
      size: ROW_HEIGHT,
      start: (20 + i) * ROW_HEIGHT,
    }));

    function Virtualized() {
      const t = useTable({ features, data: manyRows, columns });
      return (
        <DataTable
          table={t}
          renderBody={(rows) => (
            <Table.Body data-testid="vbody" style={{ height: manyRows.length * ROW_HEIGHT }}>
              {virtualItems.map((v) => {
                const row = rows[v.index];
                return (
                  <Table.Row
                    key={row.id}
                    style={{ height: v.size, transform: `translateY(${v.start}px)` }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <Table.Cell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </Table.Cell>
                    ))}
                  </Table.Row>
                );
              })}
            </Table.Body>
          )}
        />
      );
    }

    render(<Virtualized />);
    // Header still renders through DataTable
    expect(screen.getByText('Name')).toBeInTheDocument();
    // Only the virtual window is in the DOM
    const body = screen.getByTestId('vbody');
    expect(body.querySelectorAll('tr')).toHaveLength(10);
    expect(screen.getByText('Person 20')).toBeInTheDocument();
    expect(screen.getByText('Person 29')).toBeInTheDocument();
    expect(screen.queryByText('Person 0')).not.toBeInTheDocument();
    expect(screen.queryByText('Person 30')).not.toBeInTheDocument();
    // Body is sized to the full virtual height; rows carry their offsets
    expect(body).toHaveStyle({ height: `${200 * ROW_HEIGHT}px` });
    const firstRow = body.querySelector('tr');
    expect(firstRow).toHaveStyle({ transform: `translateY(${20 * ROW_HEIGHT}px)` });
  });

  it('sorts from a keyboard-focusable header button', async () => {
    const { user } = render(<TestDataTable sorting />);
    const button = screen.getByRole('button', { name: 'Sort by Name, ascending' });
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(button.closest('th')).toHaveAttribute('aria-sort', 'ascending');
  });
});

describe('DataTable options', () => {
  it('renders emptyState in one full-width row', () => {
    function Empty() {
      const t = useTable({ features, data: [], columns });
      return <DataTable table={t} emptyState="No orders match" />;
    }
    render(<Empty />);
    const cell = screen.getByText('No orders match');
    expect(cell).toHaveAttribute('colspan', '3');
    expect(screen.getAllByRole('row')).toHaveLength(2);
  });

  it('falls back to the default body when renderBody returns undefined', () => {
    function Fallback() {
      const t = useTable({ features, data, columns });
      return <DataTable table={t} renderBody={() => undefined} />;
    }
    render(<Fallback />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('aligns header and body cells from column meta', () => {
    const alignColumns: ColumnDef<Features, Person>[] = [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'role', header: 'Role', meta: { align: 'end' } },
    ];
    function Aligned() {
      const t = useTable({ features, data, columns: alignColumns });
      return <DataTable table={t} />;
    }
    render(<Aligned />);
    const th = (name: string) => screen.getByText(name).closest('th')!;
    expect(th('Role').className).not.toBe(th('Name').className);
    const alice = screen.getByText('Alice').closest('td')!;
    expect(screen.getByText('Engineer').closest('td')!.className).not.toBe(alice.className);
  });

  // Breakathlon 28: a site rule `td { text-align: center }` moved body cells.
  it('starts body cells at the start edge unless column meta aligns them', () => {
    const alignColumns: ColumnDef<Features, Person>[] = [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'role', header: 'Role', meta: { align: 'end' } },
    ];
    function Aligned() {
      const t = useTable({ features, data, columns: alignColumns });
      return <DataTable table={t} />;
    }
    render(<Aligned />);
    const alice = screen.getByText('Alice').closest('td')!;
    const engineer = screen.getByText('Engineer').closest('td')!;
    expect(alice).toHaveClass(atomicClass(probe.start));
    expect(engineer).toHaveClass(atomicClass(probe.end));
    expect(engineer).not.toHaveClass(atomicClass(probe.start));
  });

  it('passes tableProps to the Table', () => {
    function Plain() {
      const t = useTable({ features, data, columns });
      return <DataTable table={t} tableProps={{ contained: false, 'aria-label': 'People' }} />;
    }
    render(<Plain />);
    const table = screen.getByRole('table', { name: 'People' });
    expect(table.parentElement?.children).toHaveLength(1);
  });

  it('sets aria-sort none on unsorted sortable columns only', () => {
    const mixed: ColumnDef<Features, Person>[] = [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'role', header: 'Role', enableSorting: false },
    ];
    function Mixed() {
      const t = useTable({ features, data, columns: mixed });
      return <DataTable table={t} />;
    }
    render(<Mixed />);
    expect(screen.getByText('Name').closest('th')).toHaveAttribute('aria-sort', 'none');
    expect(screen.getByText('Role').closest('th')).not.toHaveAttribute('aria-sort');
  });

  it('labels the sort button with the column and next direction', async () => {
    const { user } = render(<TestDataTable sorting />);
    await user.click(screen.getByRole('button', { name: 'Sort by Name, ascending' }));
    expect(screen.getByRole('button', { name: 'Sort by Name, descending' })).toBeInTheDocument();
  });

  it('lets the app override the sort label', () => {
    function Custom() {
      const t = useTable({ features, data, columns });
      return (
        <DataTable
          table={t}
          sortLabel={({ label, nextDirection }) => `${label}: ${nextDirection}`}
        />
      );
    }
    render(<Custom />);
    expect(screen.getByRole('button', { name: 'Name: asc' })).toBeInTheDocument();
  });
});

describe('DataTable row selection', () => {
  const selectionFeatures = tableFeatures({ columnVisibilityFeature, rowSelectionFeature });
  type SelectionFeatures = typeof selectionFeatures;

  const selectionColumns: ColumnDef<SelectionFeatures, Person>[] = [
    { accessorKey: 'name', header: 'Name' },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <button type="button" onClick={() => undefined}>
          Edit {row.original.name}
        </button>
      ),
    },
  ];

  function Selectable() {
    const table = useTable({
      features: selectionFeatures,
      data,
      columns: selectionColumns,
      enableRowSelection: true,
    });
    const rows = table.getRowModel().rows;
    const selection = useRowSelection({
      rowIds: rows.map((row) => row.id),
      value: rows.filter((row) => row.getIsSelected()).map((row) => row.id),
      onValueChange: (next) => {
        table.setRowSelection(Object.fromEntries(next.map((id) => [id, true])));
      },
    });
    return <DataTable table={table} selection={selection} />;
  }

  const press = (name: string, init: MouseEventInit = {}) =>
    fireEvent.pointerDown(screen.getByText(name).closest('tr')!, { button: 0, ...init });
  const selectedRows = () =>
    screen.getAllByRole('row').filter((row) => row.getAttribute('aria-selected') === 'true');

  it('writes the selection back through TanStack state', () => {
    render(<Selectable />);
    press('Alice');
    expect(selectedRows()).toHaveLength(1);
    press('Carol', { shiftKey: true });
    expect(selectedRows()).toHaveLength(3);
  });

  it('marks the table as a multi-selectable grid', () => {
    render(<Selectable />);
    expect(screen.getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('leaves a button inside a cell clickable', () => {
    render(<Selectable />);
    press('Alice');
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Edit Bob' }), { button: 0 });
    expect(selectedRows()).toHaveLength(1);
  });

  it('renders no grid role when no selection is passed', () => {
    render(<TestDataTable />);
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });
});
