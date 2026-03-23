import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { useReactTable, getCoreRowModel, getSortedRowModel, type ColumnDef } from '@tanstack/react-table';
import { DataTable } from './data-table';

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
    const table = (() => {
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
});
