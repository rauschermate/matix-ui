'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useControllableState } from '@matix/core';
import {
  intentOf,
  isInteractiveTarget,
  rangeBetween,
  resolveClick,
  resolveSweep,
  type SelectionMode,
} from './selection';

/** Marks a row element so a drag can identify what it is over. */
const ROW_ID_ATTR = 'data-matix-row';

export interface UseRowSelectionOptions {
  /** Row ids in display order. Ranges and arrow keys follow this order. */
  rowIds: readonly string[];
  /** `multiple` by default; `single` drops Shift, Cmd and drag. */
  mode?: SelectionMode;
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

export interface RowSelectionCheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean, details?: unknown) => void;
}

export interface RowSelectionHeaderCheckboxProps extends RowSelectionCheckboxProps {
  indeterminate: boolean;
}

export interface RowSelectionRowProps {
  selected: boolean;
  tabIndex: number;
  onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  onFocus: () => void;
}

export interface UseRowSelectionResult {
  selected: readonly string[];
  isSelected: (id: string) => boolean;
  /** Spread on `Table`: the grid role, multi-select flag and selectable styling. */
  getTableProps: () => {
    role: 'grid';
    'aria-multiselectable'?: true;
    selectable: true;
  };
  /** Spread on `Table.Row`. */
  getRowProps: (id: string) => RowSelectionRowProps & Record<string, unknown>;
  /**
   * Spread on a `Checkbox` in a row. Toggling one row never clears the others,
   * and Shift adds the range from the anchor.
   */
  getCheckboxProps: (id: string) => RowSelectionCheckboxProps;
  /**
   * Spread on a `Checkbox` in the header row: checked when every row is
   * selected, indeterminate when some are. Toggling selects all or clears.
   * Multiple mode only — there is nothing to select all of otherwise.
   */
  getHeaderCheckboxProps: () => RowSelectionHeaderCheckboxProps;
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
  const { rowIds, mode = 'multiple', value, defaultValue, onValueChange } = options;

  const [selected, setSelected] = useControllableState<readonly string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onValueChange,
  });

  // The anchor and the in-flight drag never need to paint, so they stay in refs
  // and a sweep repaints only when the resulting selection actually changes.
  const anchorRef = useRef<string | null>(null);
  const dragRef = useRef<{ from: string; base: readonly string[]; last: string } | null>(null);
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

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (mode === 'none') return;
      cancelDrag();
      // Let the platform keep secondary and middle clicks for context menus
      // and new tabs, and let interactive cell content win outright.
      if (event.button !== 0) return;
      const row = event.currentTarget;
      const id = row.getAttribute(ROW_ID_ATTR);
      if (id === null) return;
      if (isInteractiveTarget(event.target, row)) return;

      const intent = intentOf(event);
      const next = resolveClick(
        { selected: selectedRef.current, anchor: anchorRef.current },
        id,
        intent,
        { mode, rowIds: rowIdsRef.current },
      );
      commit(next);
      setFocused(id);

      if (mode !== 'multiple' || intent.range) return;

      // A plain drag replaces, so it sweeps from an empty base; a Cmd-drag
      // keeps what was already selected and adds to it.
      dragRef.current = { from: id, base: intent.additive ? next.selected : [], last: id };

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
        setSelected(resolveSweep(drag.base, drag.from, overId, rowIdsRef.current));
      };
      const onUp = () => {
        dragRef.current = null;
        cancelDragRef.current = null;
        ownerDocument.removeEventListener('pointermove', onMove);
        ownerDocument.removeEventListener('pointerup', onUp);
        ownerDocument.removeEventListener('pointercancel', onUp);
      };
      cancelDragRef.current = onUp;
      ownerDocument.addEventListener('pointermove', onMove);
      ownerDocument.addEventListener('pointerup', onUp);
      ownerDocument.addEventListener('pointercancel', onUp);
    },
    [cancelDrag, commit, mode, setSelected],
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
    (id: string) => ({
      [ROW_ID_ATTR]: id,
      selected: selectedSet.has(id),
      tabIndex: id === rovingId ? 0 : -1,
      onPointerDown,
      onKeyDown,
      onFocus: () => setFocused(id),
    }),
    [onKeyDown, onPointerDown, rovingId, selectedSet],
  );

  const getTableProps = useCallback(
    () => ({
      role: 'grid' as const,
      ...(mode === 'multiple' ? { 'aria-multiselectable': true as const } : {}),
      selectable: true as const,
    }),
    [mode],
  );

  const getCheckboxProps = useCallback(
    (id: string): RowSelectionCheckboxProps => ({
      checked: selectedSet.has(id),
      onCheckedChange: (_checked, details) => {
        if (mode === 'none') return;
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
    [commit, mode, selectedSet],
  );

  const getHeaderCheckboxProps = useCallback((): RowSelectionHeaderCheckboxProps => {
    const total = rowIds.length;
    const count = selected.length;
    return {
      checked: total > 0 && count === total,
      indeterminate: count > 0 && count < total,
      onCheckedChange: () => {
        if (mode !== 'multiple') return;
        commit(
          count === 0
            ? { selected: [...rowIdsRef.current], anchor: anchorRef.current }
            : { selected: [], anchor: null },
        );
      },
    };
  }, [commit, mode, rowIds.length, selected.length]);

  const clear = useCallback(() => commit({ selected: [], anchor: null }), [commit]);
  const selectAll = useCallback(
    () => commit({ selected: [...rowIdsRef.current], anchor: anchorRef.current }),
    [commit],
  );

  return {
    selected,
    isSelected,
    getTableProps,
    getRowProps,
    getCheckboxProps,
    getHeaderCheckboxProps,
    clear,
    selectAll,
  };
}
