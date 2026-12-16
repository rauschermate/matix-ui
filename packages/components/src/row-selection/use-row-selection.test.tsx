import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createEvent, fireEvent, renderHook, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { render } from '../test-utils';
import { Table } from '../table';
import { Checkbox } from '../checkbox';
import { useRowSelection } from './use-row-selection';
import type { SelectionMode } from './selection';

const PEOPLE = [
  { id: 'r1', name: 'Alice' },
  { id: 'r2', name: 'Bob' },
  { id: 'r3', name: 'Carol' },
  { id: 'r4', name: 'Dan' },
  { id: 'r5', name: 'Eve' },
];

function Harness({
  mode = 'multiple',
  withButton = false,
  onValueChange,
}: {
  mode?: SelectionMode;
  withButton?: boolean;
  onValueChange?: (ids: readonly string[]) => void;
}) {
  const selection = useRowSelection({
    rowIds: PEOPLE.map((p) => p.id),
    mode,
    onValueChange,
  });
  return (
    <Table {...selection.getTableProps()} caption="People">
      <Table.Head>
        <Table.Row hoverable={false}>
          <Table.Header>Name</Table.Header>
          {withButton && <Table.Header>Actions</Table.Header>}
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {PEOPLE.map((person) => (
          <Table.Row key={person.id} {...selection.getRowProps(person.id)}>
            <Table.Cell>{person.name}</Table.Cell>
            {withButton && (
              <Table.Cell>
                <button type="button" onClick={() => undefined}>
                  Edit {person.name}
                </button>
              </Table.Cell>
            )}
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}

const rowOf = (name: string) => screen.getByText(name).closest('tr')!;
const selectedNames = () =>
  screen
    .getAllByRole('row')
    .filter((row) => row.getAttribute('aria-selected') === 'true')
    .map((row) => row.textContent?.replace(/Edit .*/, '').trim());

const press = (name: string, init: MouseEventInit = {}) =>
  fireEvent.pointerDown(rowOf(name), { button: 0, ...init });

describe('useRowSelection pointer gestures', () => {
  it('selects one row on a plain press', () => {
    render(<Harness />);
    press('Bob');
    expect(selectedNames()).toEqual(['Bob']);
  });

  it('replaces the selection on the next plain press', () => {
    render(<Harness />);
    press('Bob');
    press('Dan');
    expect(selectedNames()).toEqual(['Dan']);
  });

  it('toggles with Cmd and with Ctrl', () => {
    render(<Harness />);
    press('Bob');
    press('Dan', { metaKey: true });
    expect(selectedNames()).toEqual(['Bob', 'Dan']);
    press('Bob', { ctrlKey: true });
    expect(selectedNames()).toEqual(['Dan']);
  });

  it('extends a contiguous range with Shift', () => {
    render(<Harness />);
    press('Bob');
    press('Dan', { shiftKey: true });
    expect(selectedNames()).toEqual(['Bob', 'Carol', 'Dan']);
  });

  it('pivots around the same anchor on repeated Shift presses', () => {
    render(<Harness />);
    press('Carol');
    press('Eve', { shiftKey: true });
    expect(selectedNames()).toEqual(['Carol', 'Dan', 'Eve']);
    press('Alice', { shiftKey: true });
    expect(selectedNames()).toEqual(['Alice', 'Bob', 'Carol']);
  });

  it('ignores a press that starts on a button inside a cell', () => {
    render(<Harness withButton />);
    press('Bob');
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Edit Dan' }), { button: 0 });
    expect(selectedNames()).toEqual(['Bob']);
  });

  it('leaves secondary clicks to the platform', () => {
    render(<Harness />);
    press('Bob', { button: 2 });
    expect(selectedNames()).toEqual([]);
  });

  it('selects nothing in none mode', () => {
    render(<Harness mode="none" />);
    press('Bob');
    expect(selectedNames()).toEqual([]);
  });

  it('keeps single mode to one row', () => {
    render(<Harness mode="single" />);
    press('Bob');
    press('Dan', { shiftKey: true });
    expect(selectedNames()).toEqual(['Dan']);
  });

  it('reports every change to onValueChange', () => {
    const onValueChange = vi.fn();
    render(<Harness onValueChange={onValueChange} />);
    press('Bob');
    expect(onValueChange).toHaveBeenLastCalledWith(['r2']);
  });
});

describe('useRowSelection drag sweep', () => {
  afterEach(() => {
    delete (document as Partial<Document>).elementFromPoint;
  });

  /**
   * jsdom has no layout and does not implement elementFromPoint at all, so the
   * drag's hit-testing is mapped by hand: clientY picks a row by index.
   */
  function stubHitTesting() {
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: (_x: number, y: number) => rowOf(PEOPLE[y]?.name ?? 'Alice'),
    });
  }

  it('sweeps a range from the pressed row to the row under the pointer', () => {
    render(<Harness />);
    stubHitTesting();
    press('Bob');
    fireEvent.pointerMove(document, { clientX: 0, clientY: 3 });
    expect(selectedNames()).toEqual(['Bob', 'Carol', 'Dan']);
  });

  it('shrinks the sweep when the pointer comes back', () => {
    render(<Harness />);
    stubHitTesting();
    press('Bob');
    fireEvent.pointerMove(document, { clientX: 0, clientY: 3 });
    fireEvent.pointerMove(document, { clientX: 0, clientY: 2 });
    expect(selectedNames()).toEqual(['Bob', 'Carol']);
  });

  it('adds to the existing selection when the drag starts with Cmd', () => {
    render(<Harness />);
    stubHitTesting();
    press('Eve');
    press('Alice', { metaKey: true });
    fireEvent.pointerMove(document, { clientX: 0, clientY: 1 });
    expect(selectedNames()).toEqual(['Alice', 'Bob', 'Eve']);
  });

  it('stops sweeping after the pointer is released', () => {
    render(<Harness />);
    stubHitTesting();
    press('Bob');
    fireEvent.pointerUp(document);
    fireEvent.pointerMove(document, { clientX: 0, clientY: 4 });
    expect(selectedNames()).toEqual(['Bob']);
  });

  it('does not sweep on a Shift press, which is a range click', () => {
    render(<Harness />);
    stubHitTesting();
    press('Alice');
    press('Bob', { shiftKey: true });
    fireEvent.pointerMove(document, { clientX: 0, clientY: 4 });
    expect(selectedNames()).toEqual(['Alice', 'Bob']);
  });
});

describe('useRowSelection keyboard', () => {
  it('moves the selection with the arrow keys', () => {
    render(<Harness />);
    press('Bob');
    fireEvent.keyDown(rowOf('Bob'), { key: 'ArrowDown' });
    expect(selectedNames()).toEqual(['Carol']);
    fireEvent.keyDown(rowOf('Carol'), { key: 'ArrowUp' });
    expect(selectedNames()).toEqual(['Bob']);
  });

  it('extends the selection with Shift and an arrow key', () => {
    render(<Harness />);
    press('Bob');
    fireEvent.keyDown(rowOf('Bob'), { key: 'ArrowDown', shiftKey: true });
    expect(selectedNames()).toEqual(['Bob', 'Carol']);
  });

  it('stops at the last row', () => {
    render(<Harness />);
    press('Eve');
    fireEvent.keyDown(rowOf('Eve'), { key: 'ArrowDown' });
    expect(selectedNames()).toEqual(['Eve']);
  });

  it('selects everything with Cmd-A and clears with Escape', () => {
    render(<Harness />);
    press('Bob');
    fireEvent.keyDown(rowOf('Bob'), { key: 'a', metaKey: true });
    expect(selectedNames()).toHaveLength(5);
    fireEvent.keyDown(rowOf('Bob'), { key: 'Escape' });
    expect(selectedNames()).toEqual([]);
  });

  it('toggles with Space', () => {
    render(<Harness />);
    press('Bob');
    fireEvent.keyDown(rowOf('Dan'), { key: ' ', metaKey: true });
    expect(selectedNames()).toEqual(['Bob', 'Dan']);
  });

  it('keeps exactly one row in the tab order', () => {
    render(<Harness />);
    const reachable = screen
      .getAllByRole('row')
      .filter((row) => row.getAttribute('tabindex') === '0');
    expect(reachable).toHaveLength(1);
  });
});

describe('useRowSelection checkboxes', () => {
  function CheckboxHarness({ mode = 'multiple' }: { mode?: SelectionMode }) {
    const selection = useRowSelection({ rowIds: PEOPLE.map((p) => p.id), mode });
    return (
      <Table {...selection.getTableProps()}>
        <Table.Head>
          <Table.Row hoverable={false}>
            <Table.Header>
              <Checkbox {...selection.getHeaderCheckboxProps()} aria-label="Select all" />
            </Table.Header>
            <Table.Header>Name</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {PEOPLE.map((person) => (
            <Table.Row key={person.id} {...selection.getRowProps(person.id)}>
              <Table.Cell>
                <Checkbox
                  {...selection.getCheckboxProps(person.id)}
                  aria-label={`Select ${person.name}`}
                />
              </Table.Cell>
              <Table.Cell>{person.name}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  }

  const box = (name: string) => screen.getByRole('checkbox', { name });
  const headerBox = () => screen.getByRole('checkbox', { name: 'Select all' });

  it('toggles one row without clearing the others', async () => {
    const { user } = render(<CheckboxHarness />);
    await user.click(box('Select Bob'));
    await user.click(box('Select Dan'));
    expect(selectedNames()).toEqual(['Bob', 'Dan']);
    await user.click(box('Select Bob'));
    expect(selectedNames()).toEqual(['Dan']);
  });

  it('reflects selection made by clicking the row', () => {
    render(<CheckboxHarness />);
    press('Bob');
    expect(box('Select Bob')).toBeChecked();
    expect(box('Select Dan')).not.toBeChecked();
  });

  it('adds the anchor range when the checkbox is Shift-clicked', async () => {
    const { user } = render(<CheckboxHarness />);
    await user.click(box('Select Bob'));
    await user.keyboard('{Shift>}');
    await user.click(box('Select Dan'));
    await user.keyboard('{/Shift}');
    expect(selectedNames()).toEqual(['Bob', 'Carol', 'Dan']);
  });

  it('selects everything from the header checkbox and clears again', async () => {
    const { user } = render(<CheckboxHarness />);
    await user.click(headerBox());
    expect(selectedNames()).toHaveLength(5);
    await user.click(headerBox());
    expect(selectedNames()).toEqual([]);
  });

  it('clears from the header checkbox when only some rows are selected', async () => {
    const { user } = render(<CheckboxHarness />);
    press('Bob');
    await user.click(headerBox());
    expect(selectedNames()).toEqual([]);
  });

  it('shows the header checkbox as mixed for a partial selection', () => {
    render(<CheckboxHarness />);
    expect(headerBox()).toHaveAttribute('aria-checked', 'false');
    press('Bob');
    expect(headerBox()).toHaveAttribute('aria-checked', 'mixed');
    press('Alice');
    press('Eve', { shiftKey: true });
    expect(headerBox()).toHaveAttribute('aria-checked', 'true');
  });

  it('does nothing from the header checkbox in single mode', async () => {
    const { user } = render(<CheckboxHarness mode="single" />);
    await user.click(headerBox());
    expect(selectedNames()).toEqual([]);
  });

  it('leaves the row unselected when the checkbox is the press target', async () => {
    const { user } = render(<CheckboxHarness />);
    press('Eve');
    // The checkbox owns its click, so pressing it must toggle rather than
    // replace the selection the way a bare row press would.
    await user.click(box('Select Bob'));
    expect(selectedNames()).toEqual(['Bob', 'Eve']);
  });

  it('passes axe with a partial selection', async () => {
    const { container } = render(<CheckboxHarness />);
    press('Bob');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('useRowSelection cell trigger', () => {
  afterEach(() => {
    delete (document as Partial<Document>).elementFromPoint;
  });

  function CellHarness() {
    const selection = useRowSelection({
      rowIds: PEOPLE.map((p) => p.id),
      trigger: 'cell',
    });
    return (
      <Table {...selection.getTableProps()}>
        <Table.Body>
          {PEOPLE.map((person) => (
            <Table.Row key={person.id} {...selection.getRowProps(person.id)}>
              <Table.Cell
                data-testid={`pick-${person.id}`}
                {...selection.getSelectionCellProps(person.id)}
              >
                <Checkbox
                  {...selection.getCheckboxProps(person.id)}
                  aria-label={`Select ${person.name}`}
                />
              </Table.Cell>
              <Table.Cell>{person.name}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  }

  const pressCell = (id: string, init: MouseEventInit = {}) =>
    fireEvent.pointerDown(screen.getByTestId(`pick-${id}`), { button: 0, ...init });

  it('toggles on a press in the checkbox column', () => {
    render(<CellHarness />);
    pressCell('r2');
    expect(selectedNames()).toEqual(['Bob']);
    pressCell('r2');
    expect(selectedNames()).toEqual([]);
  });

  it('adds rather than replaces, so a plain press keeps the rest', () => {
    render(<CellHarness />);
    pressCell('r2');
    pressCell('r4');
    expect(selectedNames()).toEqual(['Bob', 'Dan']);
  });

  it('ignores a press on the rest of the row', () => {
    render(<CellHarness />);
    press('Bob');
    expect(selectedNames()).toEqual([]);
  });

  it('extends the anchor range on Shift', () => {
    render(<CellHarness />);
    pressCell('r2');
    pressCell('r4', { shiftKey: true });
    expect(selectedNames()).toEqual(['Bob', 'Carol', 'Dan']);
  });

  it('paints selection down the column on drag', () => {
    render(<CellHarness />);
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: (_x: number, y: number) => rowOf(PEOPLE[y]?.name ?? 'Alice'),
    });
    pressCell('r2');
    fireEvent.pointerMove(document, { clientX: 0, clientY: 3 });
    expect(selectedNames()).toEqual(['Bob', 'Carol', 'Dan']);
  });

  it('paints deselection when the press started on a selected row', () => {
    render(<CellHarness />);
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: (_x: number, y: number) => rowOf(PEOPLE[y]?.name ?? 'Alice'),
    });
    pressCell('r2');
    pressCell('r3');
    pressCell('r4');
    expect(selectedNames()).toEqual(['Bob', 'Carol', 'Dan']);
    // Pressing a selected row deselects it, and the drag carries that down.
    pressCell('r2');
    fireEvent.pointerMove(document, { clientX: 0, clientY: 3 });
    expect(selectedNames()).toEqual([]);
  });

  it('paints when the drag starts on the checkbox itself', () => {
    render(<CellHarness />);
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: (_x: number, y: number) => rowOf(PEOPLE[y]?.name ?? 'Alice'),
    });
    // The control, not the surrounding cell — the obvious place to grab.
    fireEvent.pointerDown(screen.getByRole('checkbox', { name: 'Select Bob' }), { button: 0 });
    fireEvent.pointerMove(document, { clientX: 0, clientY: 3 });
    expect(selectedNames()).toEqual(['Bob', 'Carol', 'Dan']);
  });

  it('does not double-toggle when a press on the checkbox ends in a click', async () => {
    const { user } = render(<CellHarness />);
    await user.click(screen.getByRole('checkbox', { name: 'Select Bob' }));
    expect(selectedNames()).toEqual(['Bob']);
    await user.click(screen.getByRole('checkbox', { name: 'Select Bob' }));
    expect(selectedNames()).toEqual([]);
  });

  it('keeps the checkbox out of the tab order, leaving the row to the keyboard', () => {
    render(<CellHarness />);
    expect(screen.getByRole('checkbox', { name: 'Select Bob' })).toHaveAttribute('tabindex', '-1');
  });

  it('blocks the native text selection a press would start', () => {
    render(<CellHarness />);
    const event = createEvent.pointerDown(screen.getByTestId('pick-r2'), { button: 0 });
    fireEvent(screen.getByTestId('pick-r2'), event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('holds text selection off for the length of the drag', () => {
    render(<CellHarness />);
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: (_x: number, y: number) => rowOf(PEOPLE[y]?.name ?? 'Alice'),
    });
    expect(document.body.style.userSelect).toBe('');
    pressCell('r2');
    expect(document.body.style.userSelect).toBe('none');
    fireEvent.pointerUp(document);
    expect(document.body.style.userSelect).toBe('');
  });

  it('leaves the table itself selectable, so cell text can still be copied', () => {
    render(<CellHarness />);
    // `selectable` would put user-select: none on the whole table; a cell
    // trigger must not, or the table stops being copyable.
    expect(screen.getByRole('grid').className).not.toMatch(/tableSelectable/);
  });

  it('keeps the row keyboard working', () => {
    render(<CellHarness />);
    pressCell('r2');
    fireEvent.keyDown(rowOf('Bob'), { key: 'ArrowDown', shiftKey: true });
    expect(selectedNames()).toEqual(['Bob', 'Carol']);
  });

  it('gives the cell no handler under a row trigger', () => {
    function RowTriggerHarness() {
      const selection = useRowSelection({ rowIds: PEOPLE.map((p) => p.id) });
      return (
        <Table {...selection.getTableProps()}>
          <Table.Body>
            <Table.Row {...selection.getRowProps('r1')}>
              <Table.Cell data-testid="pick-r1" {...selection.getSelectionCellProps('r1')}>
                <span>pick</span>
              </Table.Cell>
              <Table.Cell>Alice</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      );
    }
    render(<RowTriggerHarness />);
    // The row still owns the gesture, so pressing the cell selects through it.
    fireEvent.pointerDown(screen.getByTestId('pick-r1'), { button: 0 });
    expect(screen.getByText('Alice').closest('tr')).toHaveAttribute('aria-selected', 'true');
  });
});

describe('useRowSelection imperative API', () => {
  function ApiHarness() {
    const selection = useRowSelection({ rowIds: PEOPLE.map((p) => p.id) });
    return (
      <>
        <button type="button" onClick={selection.selectAll}>
          all
        </button>
        <button type="button" onClick={selection.clear}>
          none
        </button>
        <span data-testid="count">{selection.selected.length}</span>
        <span data-testid="has-bob">{String(selection.isSelected('r2'))}</span>
        <Table {...selection.getTableProps()}>
          <Table.Body>
            {PEOPLE.map((person) => (
              <Table.Row key={person.id} {...selection.getRowProps(person.id)}>
                <Table.Cell>{person.name}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </>
    );
  }

  it('selects every row and clears again', () => {
    render(<ApiHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'all' }));
    expect(screen.getByTestId('count')).toHaveTextContent('5');
    expect(screen.getByTestId('has-bob')).toHaveTextContent('true');
    fireEvent.click(screen.getByRole('button', { name: 'none' }));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
    expect(screen.getByTestId('has-bob')).toHaveTextContent('false');
  });

  it('starts from defaultValue when uncontrolled', () => {
    function WithDefault() {
      const selection = useRowSelection({
        rowIds: PEOPLE.map((p) => p.id),
        defaultValue: ['r3'],
      });
      return <span data-testid="seeded">{selection.selected.join(',')}</span>;
    }
    render(<WithDefault />);
    expect(screen.getByTestId('seeded')).toHaveTextContent('r3');
  });

  it('ignores a press on a row the hook does not know', () => {
    function Unknown() {
      const selection = useRowSelection({ rowIds: ['r1'] });
      return (
        <Table {...selection.getTableProps()}>
          <Table.Body>
            <Table.Row {...selection.getRowProps('r1')}>
              <Table.Cell>Alice</Table.Cell>
            </Table.Row>
            {/* No getRowProps, so no row id: pressing it must do nothing. */}
            <Table.Row tabIndex={-1}>
              <Table.Cell>Ghost</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      );
    }
    render(<Unknown />);
    fireEvent.pointerDown(screen.getByText('Ghost').closest('tr')!, { button: 0 });
    expect(selectedNames()).toEqual([]);
  });
});

describe('useRowSelection row trigger text selection', () => {
  it('marks the table unselectable, because the row is the drag surface', () => {
    render(<Harness />);
    expect(screen.getByRole('grid').className).toMatch(/tableSelectable/);
  });

  it('does not preventDefault, so a press on a row can still select text', () => {
    render(<Harness />);
    const row = rowOf('Bob');
    const event = createEvent.pointerDown(row, { button: 0 });
    fireEvent(row, event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('useRowSelection accessibility', () => {
  it('marks the table as a multi-selectable grid', () => {
    render(<Harness />);
    const grid = screen.getByRole('grid');
    expect(grid).toHaveAttribute('aria-multiselectable', 'true');
  });

  it('omits aria-multiselectable in single mode', () => {
    render(<Harness mode="single" />);
    expect(screen.getByRole('grid')).not.toHaveAttribute('aria-multiselectable');
  });

  it('passes axe with rows selected', async () => {
    const { container } = render(<Harness withButton />);
    press('Bob');
    press('Dan', { shiftKey: true });
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('useRowSelection identity', () => {
  const rowIds = ['r1', 'r2', 'r3'];

  it('keeps the handlers that do not read the selection stable across a change', () => {
    const { result } = renderHook(() => useRowSelection({ rowIds }));
    const before = result.current;
    act(() => before.selectAll());
    const after = result.current;
    expect(after.selected).toEqual(rowIds);
    expect(after.clear).toBe(before.clear);
    expect(after.selectAll).toBe(before.selectAll);
    expect(after.getTableProps).toBe(before.getTableProps);
    expect(after.getSelectionCellProps).toBe(before.getSelectionCellProps);
    expect(after.getRowProps('r1').onKeyDown).toBe(before.getRowProps('r1').onKeyDown);
    expect(after.getRowProps('r1').onPointerDown).toBe(before.getRowProps('r1').onPointerDown);
  });

  it('returns the same object when nothing changes', () => {
    const { result, rerender } = renderHook(() => useRowSelection({ rowIds }));
    const before = result.current;
    rerender();
    expect(result.current).toBe(before);
  });

  it('returns one shared empty object from getSelectionCellProps under a row trigger', () => {
    const { result } = renderHook(() => useRowSelection({ rowIds }));
    const props = result.current.getSelectionCellProps('r1');
    expect(props).toEqual({});
    expect(result.current.getSelectionCellProps('r2')).toBe(props);
  });
});

describe('useRowSelection user props', () => {
  function OwnHandlersHarness({
    onKeyDown,
    onCheckedChange,
  }: {
    onKeyDown: (event: React.KeyboardEvent<HTMLTableRowElement>) => void;
    onCheckedChange?: (checked: boolean, details?: unknown) => void;
  }) {
    const selection = useRowSelection({ rowIds: PEOPLE.map((p) => p.id) });
    return (
      <Table {...selection.getTableProps()}>
        <Table.Body>
          {PEOPLE.map((person) => (
            <Table.Row
              key={person.id}
              {...selection.getRowProps(person.id, { onKeyDown, 'data-person': person.name })}
            >
              <Table.Cell>
                <Checkbox
                  {...selection.getCheckboxProps(person.id, { onCheckedChange })}
                  aria-label={`Select ${person.name}`}
                />
              </Table.Cell>
              <Table.Cell>{person.name}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    );
  }

  it('runs a row onKeyDown passed to getRowProps and keeps the arrow keys', () => {
    const onKeyDown = vi.fn();
    render(<OwnHandlersHarness onKeyDown={onKeyDown} />);
    press('Bob');
    fireEvent.keyDown(rowOf('Bob'), { key: 'ArrowDown' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(selectedNames()).toEqual(['Carol']);
  });

  it('skips its own handling when the user handler prevents the default', () => {
    const opened: string[] = [];
    render(
      <OwnHandlersHarness
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          opened.push(event.currentTarget.dataset.person ?? '');
        }}
      />,
    );
    press('Bob');
    fireEvent.keyDown(rowOf('Dan'), { key: 'Enter', metaKey: true });
    expect(opened).toEqual(['Dan']);
    expect(selectedNames()).toEqual(['Bob']);
    fireEvent.keyDown(rowOf('Bob'), { key: 'ArrowDown' });
    expect(selectedNames()).toEqual(['Carol']);
  });

  it('still handles a key that a control inside the row already prevented', () => {
    render(<OwnHandlersHarness onKeyDown={() => undefined} />);
    press('Bob');
    const event = createEvent.keyDown(rowOf('Bob'), { key: 'ArrowDown' });
    event.preventDefault();
    fireEvent(rowOf('Bob'), event);
    expect(selectedNames()).toEqual(['Carol']);
  });

  it('passes other props through to the row', () => {
    render(<OwnHandlersHarness onKeyDown={() => undefined} />);
    expect(rowOf('Bob').getAttribute('data-person')).toBe('Bob');
  });

  it('runs a checkbox onCheckedChange passed to getCheckboxProps and still selects', async () => {
    const onCheckedChange = vi.fn();
    const { user } = render(
      <OwnHandlersHarness onKeyDown={() => undefined} onCheckedChange={onCheckedChange} />,
    );
    await user.click(screen.getByRole('checkbox', { name: 'Select Bob' }));
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    expect(selectedNames()).toEqual(['Bob']);
  });
});
