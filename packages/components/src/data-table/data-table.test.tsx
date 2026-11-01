import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  type ColumnDef,
} from '@tanstack/react-table';
import { flexRender } from '@tanstack/react-table';
import { DataTable } from './data-table';
import { Table } from '../table';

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

const columns: ColumnDef<Person>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'role', header: 'Role' },
  { accessorKey: 'status', header: 'Status' },
];

function TestDataTable({ sorting = false }: { sorting?: boolean }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    ...(sorting ? { getSortedRowModel: getSortedRowModel() } : {}),
  });
  return <DataTable table={table} />;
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
    void (() => {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      return useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
      });
    });
    // Use a wrapper component for hooks
    function WithToolbar() {
      const t = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
      return <DataTable table={t} toolbar={<div>Search bar</div>} />;
    }
    render(<WithToolbar />);
    expect(screen.getByText('Search bar')).toBeInTheDocument();
  });

  it('renders with pagination slot', () => {
    function WithPagination() {
      const t = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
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
      const t = useReactTable({ data: manyRows, columns, getCoreRowModel: getCoreRowModel() });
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
    const button = screen.getByRole('button', { name: 'Name' });
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(button.closest('th')).toHaveAttribute('aria-sort', 'ascending');
  });
});
