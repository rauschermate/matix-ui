export const DataTableSelectionCode = `import { useRef } from 'react';
import { rowSelectionFeature, tableFeatures, useTable } from '@tanstack/react-table';
import { DataTable } from '@matixui/components/data-table';
import { Checkbox } from '@matixui/components/checkbox';
import { useRowSelection } from '@matixui/components/row-selection';

const features = tableFeatures({ rowSelectionFeature });

function Demo() {
  // Cells read the live selection through a ref so the columns stay stable.
  const selectionRef = useRef(null);

  const columns = useMemo(() => column.columns([
    column.display({
      id: 'select',
      // selectionCell is how the drag gestures reach a cell DataTable renders.
      meta: { selectionCell: true },
      header: () => <Checkbox {...selectionRef.current?.getHeaderCheckboxProps()} aria-label="Select all" />,
      cell: ({ row }) => <Checkbox {...selectionRef.current?.getCheckboxProps(row.id)} aria-label="Select row" />,
    }),
    column.accessor('service', { header: 'Service' }),
  ]), []);

  const table = useTable({ features, data, columns, enableRowSelection: true });
  const rows = table.getRowModel().rows;

  // Controlled by TanStack, so rowSelection stays the source of truth.
  const selection = useRowSelection({
    rowIds: rows.map((row) => row.id),
    trigger: 'cell',
    value: rows.filter((row) => row.getIsSelected()).map((row) => row.id),
    onValueChange: (next) => {
      table.setRowSelection(Object.fromEntries(next.map((id) => [id, true])));
    },
  });
  selectionRef.current = selection;

  return <DataTable table={table} selection={selection} />;
}`;
