import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
// DataTable is client-only (requires useTable), so SSR test uses Table directly
import { Table } from '../table';

const rows = Array.from({ length: 50 }, (_, i) => ({
  id: i,
  name: `User ${i + 1}`,
  role: 'Engineer',
  status: 'Active',
}));

describe('DataTable SSR benchmark (underlying Table)', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('renders 50-row table structure', () => {
      renderToString(
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Name</Table.Header>
              <Table.Header>Role</Table.Header>
              <Table.Header>Status</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {rows.map((row) => (
              <Table.Row key={row.id}>
                <Table.Cell>{row.name}</Table.Cell>
                <Table.Cell>{row.role}</Table.Cell>
                <Table.Cell>{row.status}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>,
      );
    }).run();
  });
});
