'use client';

import { Table } from '@matixui/components/table';
import { Badge } from '@matixui/components/badge';
import { Button } from '@matixui/components/button';
import { Checkbox } from '@matixui/components/checkbox';
import { useRowSelection } from '@matixui/components/row-selection';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './row-selection.styles';

interface Track {
  id: string;
  name: string;
  artist: string;
  kind: 'Song' | 'Album' | 'Playlist';
}

const TRACKS: Track[] = [
  { id: 't1', name: 'Blue Monday', artist: 'New Order', kind: 'Song' },
  { id: 't2', name: 'Teardrop', artist: 'Massive Attack', kind: 'Song' },
  { id: 't3', name: 'Midnight City', artist: 'M83', kind: 'Song' },
  { id: 't4', name: 'Gold Lion', artist: 'Yeah Yeah Yeahs', kind: 'Song' },
  { id: 't5', name: 'Avalon', artist: 'Roxy Music', kind: 'Album' },
  { id: 't6', name: 'Late Night Tapes', artist: 'Various', kind: 'Playlist' },
  { id: 't7', name: 'Pink Moon', artist: 'Nick Drake', kind: 'Song' },
  { id: 't8', name: 'Protection', artist: 'Massive Attack', kind: 'Album' },
];

export function RowSelectionDefault() {
  const selection = useRowSelection({
    rowIds: TRACKS.map((track) => track.id),
    trigger: 'cell',
  });

  return (
    <div {...stylex.props(layout.wFull)}>
      <Table {...selection.getTableProps()}>
        <Table.Head>
          <Table.Row hoverable={false}>
            <Table.Header sx={styles.selectCell}>
              {/* Header checkbox: checked when all are selected, a dash when
                  some are. Clicking it selects all or clears. */}
              <Checkbox {...selection.getHeaderCheckboxProps()} aria-label="Select all tracks" />
            </Table.Header>
            <Table.Header sx={styles.firstDataCell}>Name</Table.Header>
            <Table.Header>Artist</Table.Header>
            <Table.Header>Kind</Table.Header>
            <Table.Header>Actions</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {TRACKS.map((track) => (
            <Table.Row key={track.id} {...selection.getRowProps(track.id)}>
              {/* The gestures live on this cell, so the rest of the row is
                  free for its own clicks. */}
              <Table.Cell sx={styles.selectCell} {...selection.getSelectionCellProps(track.id)}>
                <Checkbox
                  {...selection.getCheckboxProps(track.id)}
                  aria-label={`Select ${track.name}`}
                />
              </Table.Cell>
              <Table.Cell sx={styles.firstDataCell}>{track.name}</Table.Cell>
              <Table.Cell>{track.artist}</Table.Cell>
              <Table.Cell>
                <Badge variant={track.kind === 'Song' ? 'soft' : 'info'} size="sm">
                  {track.kind}
                </Badge>
              </Table.Cell>
              {/* A button inside a cell keeps its own click — the row does not
                  swallow it. Custom widgets opt in with data-row-interactive. */}
              <Table.Cell>
                <Button variant="ghost" size="sm">
                  Play
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      {/* Only speaks up once there is something to report. */}
      {selection.selected.length > 0 && (
        <p {...stylex.props(styles.count)}>
          {selection.selected.length} of {TRACKS.length} selected
        </p>
      )}
    </div>
  );
}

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

export function RowSelectionSingle() {
  const selection = useRowSelection({
    rowIds: TRACKS.slice(0, 5).map((track) => track.id),
    mode: 'single',
  });

  return (
    <div {...stylex.props(layout.wFull, layout.maxW600)}>
      <Table {...selection.getTableProps()}>
        <Table.Head>
          {/* No header checkbox: there is nothing to select all of. */}
          <Table.Row hoverable={false}>
            <Table.Header>Name</Table.Header>
            <Table.Header>Artist</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {TRACKS.slice(0, 5).map((track) => (
            <Table.Row key={track.id} {...selection.getRowProps(track.id)}>
              <Table.Cell>{track.name}</Table.Cell>
              <Table.Cell>{track.artist}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}

export const RowSelectionSingleCode = `// One row at a time: Shift, Cmd and drag are off.
const selection = useRowSelection({ rowIds, mode: 'single' });`;
