---
'@matix/components': minor
---

Add row multi-select for `Table` and `DataTable`.

`useRowSelection` from the new `@matix/components/row-selection` entry supplies the
interaction; the components supply the highlight. Pair it with a `Checkbox` column —
the highlight alone is easy to miss, and the header checkbox doubles as select-all.

```tsx
const selection = useRowSelection({ rowIds: rows.map((r) => r.id), trigger: 'cell' });

<Table {...selection.getTableProps()}>
  <Table.Row {...selection.getRowProps(row.id)}>
    <Table.Cell {...selection.getSelectionCellProps(row.id)}>
      <Checkbox {...selection.getCheckboxProps(row.id)} aria-label={`Select ${row.name}`} />
    </Table.Cell>
  </Table.Row>
</Table>;

// DataTable takes the same result:
<DataTable table={table} selection={selection} />;
```

`trigger` decides where the pointer gestures live:

- `cell` confines them to the checkbox column, leaving the rest of the row free for
  its own clicks. A press toggles one row, so pressing it again deselects and the
  others are never cleared; Shift-click adds the anchor range; a drag paints the
  pressed row's new state down the column.
- `row` (the default) makes the whole row the target and follows Finder: a plain
  click replaces the selection, Cmd-click toggles, Shift-click extends from the
  anchor, and a drag sweeps a range.

Under both, arrow keys move the selection, Shift-arrow extends, Cmd-A selects all and
Escape clears. Selection is reported through `role="grid"`, `aria-multiselectable`
and `aria-selected`, with one row in the tab order.

A press that starts on a button, link, field or anything marked
`data-row-interactive` leaves the row alone, so action columns keep working, and
secondary and middle clicks stay with the platform.

The hook is a separate entry point, so a table without selection carries none of the
interaction code — `DataTable` imports only its type. Selection is uncontrolled by
default and accepts `value`/`onValueChange`; pass TanStack's `rowSelection` state
through those to keep selection attached to rows across sorting.

`Table` also gains a `selectable` prop, which `getTableProps()` sets under a `row`
trigger: it suppresses text selection so a drag selects rows instead of painting
text. A `cell` trigger leaves the table selectable and holds selection off only for
the length of a drag. `DataTable`'s column `meta` gains `selectionCell`, which marks
the checkbox column so the gestures reach the cells `DataTable` renders itself.
