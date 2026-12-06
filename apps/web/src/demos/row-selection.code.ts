export const RowSelectionDefaultCode = `import { Table } from '@matixui/components/table';
import { Checkbox } from '@matixui/components/checkbox';
import { useRowSelection } from '@matixui/components/row-selection';

const tracks = [
  { id: 't1', name: 'Blue Monday', artist: 'New Order' },
  // ...
];

function Demo() {
  // 'cell' keeps the gestures in the checkbox column.
  const selection = useRowSelection({ rowIds: tracks.map((t) => t.id), trigger: 'cell' });

  return (
    <Table {...selection.getTableProps()}>
      <Table.Head>
        <Table.Row hoverable={false}>
          <Table.Header>
            <Checkbox {...selection.getHeaderCheckboxProps()} aria-label="Select all tracks" />
          </Table.Header>
          <Table.Header>Name</Table.Header>
          <Table.Header>Artist</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {tracks.map((track) => (
          <Table.Row key={track.id} {...selection.getRowProps(track.id)}>
            <Table.Cell {...selection.getSelectionCellProps(track.id)}>
              <Checkbox
                {...selection.getCheckboxProps(track.id)}
                aria-label={\`Select \${track.name}\`}
              />
            </Table.Cell>
            <Table.Cell>{track.name}</Table.Cell>
            <Table.Cell>{track.artist}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}`;

export const RowSelectionSingleCode = `// One row at a time: Shift, Cmd and drag are off.
const selection = useRowSelection({ rowIds, mode: 'single' });`;
