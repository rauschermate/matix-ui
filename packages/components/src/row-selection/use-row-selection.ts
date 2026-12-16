'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useControllableState } from '@matixui/core';
import {
  intentOf,
  isInteractiveTarget,
  rangeBetween,
  resolveClick,
  resolvePaint,
  resolveSweep,
  type SelectionMode,
} from './selection';

/** Marks a row element so a drag can identify what it is over. */
const ROW_ID_ATTR = 'data-matix-row';

const NO_CELL_PROPS: { onPointerDown?: (event: React.PointerEvent<HTMLElement>) => void } =
  Object.freeze({});

export interface UseRowSelectionOptions {
  /** Row ids in display order. Ranges and arrow keys follow this order. */
  rowIds: readonly string[];
  /** `multiple` by default; `single` drops Shift, Cmd and drag. */
  mode?: SelectionMode;
  /**
   * Where the pointer gestures live. `row` (default) makes the whole row the
   * target. `cell` confines them to the checkbox column, leaving the rest of
   * the row free for its own clicks — and a press there toggles rather than
   * replaces, so clicking the same row again deselects it.
   */
  trigger?: 'row' | 'cell';
  /** Controlled selection. Omit for uncontrolled. */
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (selected: readonly string[]) => void;
}

/**
 * Reads Shift out of a checkbox change callback's second argument.
 *
 * Typed `unknown` on purpose: a callback parameter is contravariant, so naming
 * a narrower shape would reject the details object Base UI actually passes —
 * and this module stays free of any checkbox library's types.
 */
function shiftHeld(details: unknown): boolean {
  if (typeof details !== 'object' || details === null) return false;
  const event = (details as { event?: unknown }).event;
  if (typeof event !== 'object' || event === null) return false;
  return (event as { shiftKey?: unknown }).shiftKey === true;
}

/**
 * Runs the consumer's handler first. If that handler calls `preventDefault()`,
 * the hook's handler does not run. An event that arrives already prevented, for
 * example from a control in a cell, still reaches the hook, as it did before
 * the getters took handlers.
 */
function composeHandlers<E extends { defaultPrevented: boolean }>(
  theirs: ((event: E) => void) | undefined,
  ours: (event: E) => void,
): (event: E) => void {
  if (theirs === undefined) return ours;
  return (event) => {
    const preventedBefore = event.defaultPrevented;
    theirs(event);
    if (preventedBefore || !event.defaultPrevented) ours(event);
  };
}

/** A checkbox handler can call `details.cancel()` to keep the hook out. */
function isCanceled(details: unknown): boolean {
  return (
    typeof details === 'object' &&
    details !== null &&
    (details as { isCanceled?: unknown }).isCanceled === true
  );
}

/**
 * Props the consumer passes to `getRowProps` and `getSelectionCellProps`. The
 * getter composes these handlers with its own; every other prop passes through.
 * Method syntax keeps handlers typed for a narrower element assignable.
 */
export interface RowSelectionUserProps {
  onPointerDown?(event: React.PointerEvent<HTMLElement>): void;
  onKeyDown?(event: React.KeyboardEvent<HTMLElement>): void;
  onFocus?(event: React.FocusEvent<HTMLElement>): void;
  [prop: string]: unknown;
}

export interface RowSelectionCheckboxUserProps {
  onCheckedChange?(checked: boolean, details?: unknown): void;
  onPointerDown?(event: React.PointerEvent<HTMLElement>): void;
  [prop: string]: unknown;
}

export interface RowSelectionCheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean, details?: unknown) => void;
  /** Present only while `trigger` is `cell`: arms a drag from the control. */
  onPointerDown?: (event: React.PointerEvent<HTMLElement>) => void;
  /** `-1` while `trigger` is `cell`, where the row owns the keyboard. */
  tabIndex?: number;
}

export interface RowSelectionHeaderCheckboxProps extends RowSelectionCheckboxProps {
  indeterminate: boolean;
}

export interface RowSelectionRowProps {
  selected: boolean;
  tabIndex: number;
  /** Present only while `trigger` is `row`. */
  onPointerDown?: (event: React.PointerEvent<HTMLElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  onFocus: (event: React.FocusEvent<HTMLElement>) => void;
}

export interface UseRowSelectionResult {
  selected: readonly string[];
  isSelected: (id: string) => boolean;
  /** Spread on `Table`: the grid role, multi-select flag and selectable styling. */
  getTableProps: () => {
    role: 'grid';
    'aria-multiselectable'?: true;
    selectable?: true;
  };
  /**
   * Spread on `Table.Row`. Pass your own row props as the second argument, not
   * after the spread: a later `onKeyDown` would replace the arrow-key handler.
   */
  getRowProps: (
    id: string,
    props?: RowSelectionUserProps,
  ) => RowSelectionRowProps & Record<string, unknown>;
  /**
   * Spread on a `Checkbox` in a row. Toggling one row never clears the others,
   * and Shift adds the range from the anchor.
   */
  getCheckboxProps: (
    id: string,
    props?: RowSelectionCheckboxUserProps,
  ) => RowSelectionCheckboxProps & Record<string, unknown>;
  /**
   * Spread on the `Table.Cell` holding a row checkbox. Carries the pointer
   * gestures while `trigger` is `cell`, so a press anywhere in that column
   * toggles the row and a drag paints down it. Empty otherwise.
   */
  getSelectionCellProps: (
    id: string,
    props?: RowSelectionUserProps,
  ) => {
    onPointerDown?: (event: React.PointerEvent<HTMLElement>) => void;
  } & Record<string, unknown>;
  /**
   * Spread on a `Checkbox` in the header row: checked when every row is
   * selected, indeterminate when some are. Toggling selects all or clears.
   * Multiple mode only — there is nothing to select all of otherwise.
   */
  getHeaderCheckboxProps: (
    props?: RowSelectionCheckboxUserProps,
  ) => RowSelectionHeaderCheckboxProps & Record<string, unknown>;
  clear: () => void;
  selectAll: () => void;
}

/**
 * Finder-style row selection: click replaces, Cmd-click toggles, Shift-click
 * extends from the anchor, and a press-and-drag sweeps a range.
 *
 * The hook owns no row markup. It returns prop getters so `Table` stays a
 * server component and the consumer decides what a row is.
 */
export function useRowSelection(options: UseRowSelectionOptions): UseRowSelectionResult {
  const {
    rowIds,
    mode = 'multiple',
    trigger = 'row',
    value,
    defaultValue,
    onValueChange,
  } = options;
  const cellTrigger = trigger === 'cell';

  const [selected, setSelected] = useControllableState<readonly string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
  });

  // The anchor and the in-flight drag never need to paint, so they stay in refs
  // and a sweep repaints only when the resulting selection actually changes.
  const anchorRef = useRef<string | null>(null);
  const dragRef = useRef<{
    from: string;
    base: readonly string[];
    last: string;
    /** Null sweeps a range; a boolean paints that state down the column. */
    paint: boolean | null;
  } | null>(null);
  // Teardown for the listeners of the drag in flight. A pointerup that lands
  // outside the document never reaches us, so the next press and unmount both
  // have to be able to cancel a drag that was left open.
  const cancelDragRef = useRef<(() => void) | null>(null);
  const [focused, setFocused] = useState<string | null>(null);

  const rowIdsRef = useRef(rowIds);
  rowIdsRef.current = rowIds;
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const isSelected = useCallback((id: string) => selectedSet.has(id), [selectedSet]);

  const commit = useCallback(
    (next: { selected: readonly string[]; anchor: string | null }) => {
      anchorRef.current = next.anchor;
      setSelected(next.selected);
    },
    [setSelected],
  );

  const cancelDrag = useCallback(() => {
    cancelDragRef.current?.();
  }, []);

  useEffect(() => cancelDrag, [cancelDrag]);

  /**
   * Shared by the two pointer entry points.
   *
   * `suppressTextSelection` is set for presses in the checkbox column, where a
   * drag means "select these rows" and a text highlight trailing behind it is
   * noise. Elsewhere the table stays selectable, so cell text can still be
   * highlighted and copied.
   */
  const startGesture = useCallback(
    (event: React.PointerEvent<HTMLElement>, options: { suppressTextSelection: boolean }) => {
      if (mode === 'none') return;
      cancelDrag();
      // Let the platform keep secondary and middle clicks for context menus
      // and new tabs.
      if (event.button !== 0) return;
      const row = event.currentTarget.closest(`[${ROW_ID_ATTR}]`);
      if (row === null) return;
      const id = row.getAttribute(ROW_ID_ATTR);
      if (id === null) return;

      if (options.suppressTextSelection) {
        // Stops the browser starting a text selection from this press. It also
        // suppresses the focus a press would bring, so place that by hand.
        event.preventDefault();
        row.ownerDocument.getSelection()?.removeAllRanges();
        if (row instanceof HTMLElement) row.focus({ preventScroll: true });
      }

      // A press in the checkbox column reads as ticking a box: it toggles and
      // never clears the rest. Shift still extends from the anchor.
      const intent = cellTrigger ? { additive: true, range: event.shiftKey } : intentOf(event);
      const before = selectedRef.current;
      const next = resolveClick({ selected: before, anchor: anchorRef.current }, id, intent, {
        mode,
        rowIds: rowIdsRef.current,
      });
      commit(next);
      const settled = next.selected;
      setFocused(id);

      if (mode !== 'multiple' || intent.range) return;

      dragRef.current = cellTrigger
        ? // Paint whatever this press resolved to across the swept rows.
          { from: id, base: before, last: id, paint: settled.includes(id) }
        : // A plain drag replaces, so it sweeps from an empty base; a Cmd-drag
          // keeps what was already selected and adds to it.
          { from: id, base: intent.additive ? settled : [], last: id, paint: null };

      // A pointer that leaves the control mid-drag can still seed a selection,
      // so hold it off for the whole gesture rather than only at the press.
      const body = row.ownerDocument.body;
      const restoreUserSelect = options.suppressTextSelection ? body.style.userSelect : null;
      if (options.suppressTextSelection) body.style.userSelect = 'none';

      const ownerDocument = row.ownerDocument;
      const onMove = (moveEvent: PointerEvent) => {
        const drag = dragRef.current;
        if (drag === null) return;
        // Point hit-testing needs layout, which a non-rendering environment
        // may not provide; a drag then simply does not extend.
        const overRow = ownerDocument
          .elementFromPoint?.(moveEvent.clientX, moveEvent.clientY)
          ?.closest(`[${ROW_ID_ATTR}]`);
        const overId = overRow?.getAttribute(ROW_ID_ATTR);
        if (overId == null || overId === drag.last) return;
        drag.last = overId;
        setSelected(
          drag.paint === null
            ? resolveSweep(drag.base, drag.from, overId, rowIdsRef.current)
            : resolvePaint(drag.base, rowIdsRef.current, drag.from, overId, drag.paint),
        );
      };
      const onUp = () => {
        dragRef.current = null;
        cancelDragRef.current = null;
        if (restoreUserSelect !== null) body.style.userSelect = restoreUserSelect;
        ownerDocument.removeEventListener('pointermove', onMove);
        ownerDocument.removeEventListener('pointerup', onUp);
        ownerDocument.removeEventListener('pointercancel', onUp);
      };
      cancelDragRef.current = onUp;
      ownerDocument.addEventListener('pointermove', onMove);
      ownerDocument.addEventListener('pointerup', onUp);
      ownerDocument.addEventListener('pointercancel', onUp);
    },
    [cancelDrag, cellTrigger, commit, mode, setSelected],
  );

  // The row keeps the interactive-content guard: a button in a cell must win
  // over the gesture. The checkbox path skips it, because there the control
  // being pressed is the selection control.
  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const row = event.currentTarget.closest(`[${ROW_ID_ATTR}]`);
      if (row !== null && isInteractiveTarget(event.target, row)) return;
      startGesture(event, { suppressTextSelection: cellTrigger });
    },
    [cellTrigger, startGesture],
  );

  const onCheckboxPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      // The cell wraps this control, so stop the bubble or the gesture runs twice.
      event.stopPropagation();
      startGesture(event, { suppressTextSelection: true });
    },
    [startGesture],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (mode === 'none') return;
      const row = event.currentTarget;
      const id = row.getAttribute(ROW_ID_ATTR);
      if (id === null) return;
      const ids = rowIdsRef.current;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
        if (mode !== 'multiple') return;
        event.preventDefault();
        commit({ selected: [...ids], anchor: anchorRef.current ?? id });
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        commit({ selected: [], anchor: null });
        return;
      }

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const next = ids[ids.indexOf(id) + step];
        if (next === undefined) return;

        if (mode === 'multiple' && event.shiftKey) {
          const anchor = anchorRef.current ?? id;
          setSelected(rangeBetween(ids, anchor, next));
          anchorRef.current = anchor;
        } else {
          commit({ selected: [next], anchor: next });
        }
        setFocused(next);
        // Focus follows the roving tabIndex, which React has not written yet.
        const target = row.parentElement?.querySelector(`[${ROW_ID_ATTR}="${CSS.escape(next)}"]`);
        if (target instanceof HTMLElement) target.focus();
        return;
      }

      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        commit(
          resolveClick(
            { selected: selectedRef.current, anchor: anchorRef.current },
            id,
            intentOf(event),
            {
              mode,
              rowIds: ids,
            },
          ),
        );
      }
    },
    [commit, mode, setSelected],
  );

  // One row stays reachable by Tab; arrow keys move from there.
  const rovingId = focused ?? selected[0] ?? rowIds[0] ?? null;

  const getRowProps = useCallback(
    (id: string, props?: RowSelectionUserProps) => ({
      ...props,
      [ROW_ID_ATTR]: id,
      selected: selectedSet.has(id),
      tabIndex: id === rovingId ? 0 : -1,
      // With a cell trigger the row keeps the keyboard but gives up the
      // pointer, so the rest of the row stays clickable for its own purposes.
      ...(cellTrigger
        ? {}
        : { onPointerDown: composeHandlers(props?.onPointerDown, onPointerDown) }),
      onKeyDown: composeHandlers(props?.onKeyDown, onKeyDown),
      onFocus: composeHandlers(props?.onFocus, () => setFocused(id)),
    }),
    [cellTrigger, onKeyDown, onPointerDown, rovingId, selectedSet],
  );

  const getSelectionCellProps = useCallback(
    (_id: string, props?: RowSelectionUserProps) => {
      if (!cellTrigger) return props ?? NO_CELL_PROPS;
      return { ...props, onPointerDown: composeHandlers(props?.onPointerDown, onPointerDown) };
    },
    [cellTrigger, onPointerDown],
  );

  const getTableProps = useCallback(
    () => ({
      role: 'grid' as const,
      ...(mode === 'multiple' ? { 'aria-multiselectable': true as const } : {}),
      // Only a row trigger makes the whole table a drag surface, so only then
      // does blanket text selection fight it. A cell trigger leaves the table
      // selectable and holds selection off for the length of the gesture.
      ...(cellTrigger ? {} : { selectable: true as const }),
    }),
    [cellTrigger, mode],
  );

  const getCheckboxProps = useCallback(
    (id: string, props?: RowSelectionCheckboxUserProps) => ({
      ...props,
      checked: selectedSet.has(id),
      // With a cell trigger the row owns the keyboard, so the control stays out
      // of the tab order and its change can only ever come from a pointer.
      ...(cellTrigger
        ? {
            onPointerDown: composeHandlers(props?.onPointerDown, onCheckboxPointerDown),
            tabIndex: -1,
          }
        : {}),
      onCheckedChange: (checked: boolean, details?: unknown) => {
        props?.onCheckedChange?.(checked, details);
        if (isCanceled(details)) return;
        // With a cell trigger the press already applied the change, and the
        // control is out of the tab order, so nothing should reach this.
        if (mode === 'none' || cellTrigger) return;
        // A checkbox is additive by nature, so it never clears the rest; Shift
        // adds the anchor range on top.
        const range = shiftHeld(details);
        commit(
          resolveClick(
            { selected: selectedRef.current, anchor: anchorRef.current },
            id,
            { additive: true, range },
            { mode, rowIds: rowIdsRef.current },
          ),
        );
        setFocused(id);
      },
    }),
    [cellTrigger, commit, mode, onCheckboxPointerDown, selectedSet],
  );

  const getHeaderCheckboxProps = useCallback(
    (props?: RowSelectionCheckboxUserProps) => {
      const total = rowIds.length;
      const count = selected.length;
      return {
        ...props,
        checked: total > 0 && count === total,
        indeterminate: count > 0 && count < total,
        onCheckedChange: (checked: boolean, details?: unknown) => {
          props?.onCheckedChange?.(checked, details);
          if (isCanceled(details) || mode !== 'multiple') return;
          commit(
            count === 0
              ? { selected: [...rowIdsRef.current], anchor: anchorRef.current }
              : { selected: [], anchor: null },
          );
        },
      };
    },
    [commit, mode, rowIds.length, selected.length],
  );

  const clear = useCallback(() => commit({ selected: [], anchor: null }), [commit]);
  const selectAll = useCallback(
    () => commit({ selected: [...rowIdsRef.current], anchor: anchorRef.current }),
    [commit],
  );

  return useMemo(
    () => ({
      selected,
      isSelected,
      getTableProps,
      getRowProps,
      getSelectionCellProps,
      getCheckboxProps,
      getHeaderCheckboxProps,
      clear,
      selectAll,
    }),
    [
      selected,
      isSelected,
      getTableProps,
      getRowProps,
      getSelectionCellProps,
      getCheckboxProps,
      getHeaderCheckboxProps,
      clear,
      selectAll,
    ],
  );
}
