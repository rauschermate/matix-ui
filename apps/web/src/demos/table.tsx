'use client';

import { useMemo, useState } from 'react';
import { Table } from '@matixui/components/table';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles as sortStyles } from './table.styles';

interface Row {
  invoice: string;
  status: string;
  method: string;
  amount: string;
}

const INVOICES: Row[] = [
  { invoice: 'INV001', status: 'Paid', method: 'Credit Card', amount: '$250.00' },
  { invoice: 'INV002', status: 'Pending', method: 'PayPal', amount: '$150.00' },
  { invoice: 'INV003', status: 'Unpaid', method: 'Bank Transfer', amount: '$350.00' },
];

const LABELS: Record<keyof Row, string> = {
  invoice: 'Invoice',
  status: 'Status',
  method: 'Method',
  amount: 'Amount',
};

export function TableDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW600)}>
      <Table>
        <Table.Head>
          <Table.Row>
            <Table.Header>Invoice</Table.Header>
            <Table.Header>Status</Table.Header>
            <Table.Header>Method</Table.Header>
            <Table.Header>
              <span {...stylex.props(layout.block, layout.text_right)}>Amount</span>
            </Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Cell>INV001</Table.Cell>
            <Table.Cell>Paid</Table.Cell>
            <Table.Cell>Credit Card</Table.Cell>
            <Table.Cell>
              <span {...stylex.props(layout.block, layout.text_right)}>$250.00</span>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>INV002</Table.Cell>
            <Table.Cell>Pending</Table.Cell>
            <Table.Cell>PayPal</Table.Cell>
            <Table.Cell>
              <span {...stylex.props(layout.block, layout.text_right)}>$150.00</span>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>INV003</Table.Cell>
            <Table.Cell>Unpaid</Table.Cell>
            <Table.Cell>Bank Transfer</Table.Cell>
            <Table.Cell>
              <span {...stylex.props(layout.block, layout.text_right)}>$350.00</span>
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </div>
  );
}
export const TableDefaultCode = `import { Table } from '@matixui/components/table';

<Table>
  <Table.Head>
    <Table.Row>
      <Table.Header>Invoice</Table.Header>
      <Table.Header>Status</Table.Header>
      <Table.Header>Method</Table.Header>
      <Table.Header>Amount</Table.Header>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    <Table.Row>
      <Table.Cell>INV001</Table.Cell>
      <Table.Cell>Paid</Table.Cell>
      <Table.Cell>Credit Card</Table.Cell>
      <Table.Cell>$250.00</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table>`;

export function TableSortableHeaders() {
  const [sort, setSort] = useState<{ key: keyof Row; dir: 'asc' | 'desc' }>({
    key: 'invoice',
    dir: 'asc',
  });

  const rows = useMemo(() => {
    const copy = [...INVOICES];
    copy.sort((a, b) => {
      const result = String(a[sort.key]).localeCompare(String(b[sort.key]), undefined, {
        numeric: true,
      });
      return sort.dir === 'asc' ? result : -result;
    });
    return copy;
  }, [sort]);

  const toggle = (key: keyof Row) =>
    setSort((prev) => ({ key, dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc' }));

  const ariaSort = (key: keyof Row) =>
    sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';

  return (
    <div {...stylex.props(layout.wFull, layout.maxW600)}>
      <Table>
        <Table.Head>
          <Table.Row hoverable={false}>
            {(['invoice', 'status', 'method'] as const).map((key) => (
              <Table.Header key={key} sortable aria-sort={ariaSort(key)}>
                <button
                  type="button"
                  onClick={() => toggle(key)}
                  {...stylex.props(sortStyles.sortButton)}
                >
                  {LABELS[key]}
                  <span aria-hidden>
                    {sort.key === key ? (sort.dir === 'asc' ? '↑' : '↓') : '↕'}
                  </span>
                </button>
              </Table.Header>
            ))}
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={row.invoice}>
              <Table.Cell>{row.invoice}</Table.Cell>
              <Table.Cell>{row.status}</Table.Cell>
              <Table.Cell>{row.method}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}

export const TableSortableHeadersCode = `// The sortable prop styles the header; the sorting itself is yours.
<Table.Header sortable aria-sort={ariaSort('invoice')}>
  <button type="button" onClick={() => toggle('invoice')}>
    Invoice
  </button>
</Table.Header>`;

export function TableWithFooter() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW600)}>
      <Table>
        <Table.Head>
          <Table.Row hoverable={false}>
            <Table.Header>Invoice</Table.Header>
            <Table.Header>Status</Table.Header>
            <Table.Header>
              <span {...stylex.props(layout.block, layout.text_right)}>Amount</span>
            </Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {INVOICES.map((row) => (
            <Table.Row key={row.invoice}>
              <Table.Cell>{row.invoice}</Table.Cell>
              <Table.Cell>{row.status}</Table.Cell>
              <Table.Cell>
                <span {...stylex.props(layout.block, layout.text_right)}>{row.amount}</span>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
        <Table.Foot>
          <Table.Row hoverable={false}>
            <Table.Cell colSpan={2}>Total</Table.Cell>
            <Table.Cell>
              <span {...stylex.props(layout.block, layout.text_right)}>$750.00</span>
            </Table.Cell>
          </Table.Row>
        </Table.Foot>
      </Table>
    </div>
  );
}

export const TableWithFooterCode = `<Table>
  <Table.Head>…</Table.Head>
  <Table.Body>…</Table.Body>
  <Table.Foot>
    <Table.Row hoverable={false}>
      <Table.Cell colSpan={2}>Total</Table.Cell>
      <Table.Cell>$750.00</Table.Cell>
    </Table.Row>
  </Table.Foot>
</Table>`;
