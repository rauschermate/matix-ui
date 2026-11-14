---
'@matix/components': minor
---

Add Finder-style row multi-select for `Table` and `DataTable`, with no checkboxes.

`useRowSelection` from the new `@matix/components/row-selection` entry supplies the
interaction; the components supply the highlight.

```tsx
const selection = useRowSelection({ rowIds: rows.map((r) => r.id) });

<Table {...selection.getTableProps()}>
  <Table.Row {...selection.getRowProps(row.id)} />
</Table>;

// DataTable takes the same result:
<DataTable table={table} selection={selection} />;
```

Click selects one row, Cmd-click toggles, Shift-click extends from the anchor,
Cmd-Shift-click adds a range, and press-and-drag sweeps. Arrow keys move the
selection, Shift-arrow extends, Cmd-A selects all and Escape clears.

A press that starts on a button, link, field or anything marked
`data-row-interactive` leaves the row alone, so action columns keep working.
Secondary and middle clicks stay with the platform.

The hook is a separate entry point, so a table without selection carries none of
the interaction code — `DataTable` imports only its type. Selection is uncontrolled
by default and accepts `value`/`onValueChange`; pass TanStack's `rowSelection`
state through those to keep selection attached to rows across sorting.

`Table` also gains a `selectable` prop, which `getTableProps()` sets for you: it
suppresses text selection so a drag selects rows instead of painting text.
