---
'@matix/components': minor
---

`DataTable` now takes a TanStack Table v9 instance. The peer range moves to `>=9.0.0 <10.0.0`.

Build the instance with `useTable()` and an explicit feature set:

```tsx
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

const table = useTable({ features, data, columns });
```

`DataTableProps`, `SortLabelInfo` and the re-exported `ColumnDef` are generic over the
feature set as well as the row type — `DataTableProps<TFeatures, TData>`. Type parameters
you pass explicitly need the extra argument; inferred usage does not change.

Sorting, column visibility and row selection are opt-in in v9, so `DataTable` reads those
methods only when your feature set provides them and falls back to the core row API
otherwise. A table built without `rowSortingFeature` renders plain headers instead of
inert sort buttons.
