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

export const TableSortableHeadersCode = `// The sortable prop styles the header; the sorting itself is yours.
<Table.Header sortable aria-sort={ariaSort('invoice')}>
  <Button variant="ghost" size="xs" onClick={() => toggle('invoice')}>
    Invoice <span aria-hidden>{sort.dir === 'asc' ? '↑' : '↓'}</span>
  </Button>
</Table.Header>`;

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

export const TableDenseCode = `import { Table } from '@matixui/components/table';

<Table size="sm">
  <Table.Head>
    <Table.Row>
      <Table.Header>Invoice</Table.Header>
      <Table.Header>Status</Table.Header>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    {invoices.map((row) => (
      <Table.Row key={row.invoice}>
        <Table.Cell>{row.invoice}</Table.Cell>
        <Table.Cell>{row.status}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>`;
