'use client';

import { Table } from '@matix/components/table';

export function TableDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 600 }}>
      <Table>
        <Table.Head>
          <Table.Row>
            <Table.Header>Invoice</Table.Header>
            <Table.Header>Status</Table.Header>
            <Table.Header>Method</Table.Header>
            <Table.Header>
              <span style={{ display: 'block', textAlign: 'right' }}>Amount</span>
            </Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Cell>INV001</Table.Cell>
            <Table.Cell>Paid</Table.Cell>
            <Table.Cell>Credit Card</Table.Cell>
            <Table.Cell>
              <span style={{ display: 'block', textAlign: 'right' }}>$250.00</span>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>INV002</Table.Cell>
            <Table.Cell>Pending</Table.Cell>
            <Table.Cell>PayPal</Table.Cell>
            <Table.Cell>
              <span style={{ display: 'block', textAlign: 'right' }}>$150.00</span>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>INV003</Table.Cell>
            <Table.Cell>Unpaid</Table.Cell>
            <Table.Cell>Bank Transfer</Table.Cell>
            <Table.Cell>
              <span style={{ display: 'block', textAlign: 'right' }}>$350.00</span>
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

export function TablePlainHeaders() {
  return (
    <div style={{ width: '100%', maxWidth: 600 }}>
      <Table headerVariant="plain" contained={false}>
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
export const TablePlainHeadersCode = `<Table headerVariant="plain" contained={false}>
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
