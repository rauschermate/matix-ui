'use client';

import { Table } from '@matix/components/table';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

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
export const TableDefaultCode = `import { Table } from '@matix/components/table';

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

export function TableBandedHeaders() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW600)}>
      <Table headerVariant="banded" contained={false}>
        <Table.Head>
          <Table.Row hoverable={false}>
            <Table.Header>Invoice</Table.Header>
            <Table.Header>Status</Table.Header>
            <Table.Header>Method</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Cell>INV001</Table.Cell>
            <Table.Cell>Paid</Table.Cell>
            <Table.Cell>Credit Card</Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>INV002</Table.Cell>
            <Table.Cell>Pending</Table.Cell>
            <Table.Cell>PayPal</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </div>
  );
}
export const TableBandedHeadersCode = `<Table headerVariant="banded" contained={false}>
  <Table.Head>
    <Table.Row hoverable={false}>
      <Table.Header>Invoice</Table.Header>
      <Table.Header>Status</Table.Header>
      <Table.Header>Method</Table.Header>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    <Table.Row>
      <Table.Cell>INV001</Table.Cell>
      <Table.Cell>Paid</Table.Cell>
      <Table.Cell>Credit Card</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table>`;
