import { render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { Table } from './table';
import { atomicClass } from '../test-utils';

const probe = stylex.create({
  relative: { position: 'relative' },
  scrollX: { overflowX: 'auto' },
  bandedCase: { '--mtx-table-header-case': 'uppercase' },
  denseCell: { '--mtx-table-cell-padding-block': spacing['1.5'] },
  denseInline: { '--mtx-table-cell-padding-inline': spacing['3'] },
  denseHeader: { '--mtx-table-header-padding-block': spacing['1.5'] },
});

function SampleTable() {
  return (
    <Table>
      <Table.Head>
        <Table.Row>
          <Table.Header>Name</Table.Header>
          <Table.Header>Role</Table.Header>
          <Table.Header>Status</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.Cell>Alice</Table.Cell>
          <Table.Cell>Engineer</Table.Cell>
          <Table.Cell>Active</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Cell>Bob</Table.Cell>
          <Table.Cell>Designer</Table.Cell>
          <Table.Cell>Inactive</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  );
}

describe('Table', () => {
  it('renders without crashing', () => {
    render(<SampleTable />);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<SampleTable />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders column headers', () => {
    render(<SampleTable />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Role')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('renders cell data', () => {
    render(<SampleTable />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('renders without container', () => {
    render(
      <Table contained={false}>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Data</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByText('Data')).toBeInTheDocument();
  });

  it('renders with caption', () => {
    render(
      <Table caption="User list">
        <Table.Body>
          <Table.Row>
            <Table.Cell>Data</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByText('User list')).toBeInTheDocument();
  });

  it('renders selected row with aria-selected', () => {
    render(
      <Table>
        <Table.Body>
          <Table.Row selected>
            <Table.Cell>Selected</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByRole('row', { name: /selected/i })).toHaveAttribute('aria-selected', 'true');
  });

  it('passes style through Body, Row, and Cell for virtualizer positioning', () => {
    render(
      <Table>
        <Table.Body data-testid="body" style={{ height: 4000, position: 'relative' }}>
          <Table.Row data-testid="row" style={{ transform: 'translateY(120px)' }}>
            <Table.Cell data-testid="cell" style={{ height: 40 }}>
              Data
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(screen.getByTestId('body')).toHaveStyle({ height: '4000px' });
    expect(screen.getByTestId('row')).toHaveStyle({ transform: 'translateY(120px)' });
    expect(screen.getByTestId('cell')).toHaveStyle({ height: '40px' });
  });

  it('renders Table.Foot', () => {
    render(
      <Table>
        <Table.Foot>
          <Table.Row>
            <Table.Cell>Total: 2</Table.Cell>
          </Table.Row>
        </Table.Foot>
      </Table>,
    );
    expect(screen.getByText('Total: 2')).toBeInTheDocument();
  });

  it('keeps the scroll container when contained is false', () => {
    const { rerender } = render(<SampleTable />);
    const containedClass = screen.getByRole('table').parentElement?.className;
    rerender(
      <Table contained={false}>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Data</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    const scroll = screen.getByRole('table').parentElement;
    expect(scroll?.tagName).toBe('DIV');
    expect(scroll).toHaveClass(atomicClass(probe.scrollX));
    expect(scroll?.className).not.toBe(containedClass);
  });

  it('positions the scroll container so absolute content stays inside it', () => {
    render(
      <Table contained={false}>
        <Table.Head>
          <Table.Row>
            <Table.Header>
              <span>Actions</span>
            </Table.Header>
          </Table.Row>
        </Table.Head>
      </Table>,
    );
    expect(screen.getByRole('table').parentElement).toHaveClass(atomicClass(probe.relative));
  });

  it('sets the dense cell padding on the table with size="sm"', () => {
    render(
      <Table size="sm">
        <Table.Body>
          <Table.Row>
            <Table.Cell>Data</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    const table = screen.getByRole('table');
    expect(table).toHaveClass(atomicClass(probe.denseCell));
    expect(table).toHaveClass(atomicClass(probe.denseInline));
    expect(table).toHaveClass(atomicClass(probe.denseHeader));
  });

  it('keeps the default padding without size', () => {
    render(<SampleTable />);
    expect(screen.getByRole('table')).not.toHaveClass(atomicClass(probe.denseCell));
  });
});
