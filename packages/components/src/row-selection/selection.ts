// Pure selection algebra — no React, no DOM mutation. Kept separate so the
// rules are testable on their own and the hook stays a thin event adapter.

export type SelectionMode = 'none' | 'single' | 'multiple';

/** Which Finder gesture a pointer or key event asked for. */
export interface SelectionIntent {
  /** Cmd (macOS) or Ctrl: add to or remove from the selection. */
  additive: boolean;
  /** Shift: extend from the anchor row. */
  range: boolean;
}

export interface SelectionState {
  selected: readonly string[];
  /** Row that a Shift gesture extends from. */
  anchor: string | null;
}

/** Reads the gesture out of an event without depending on the event's type. */
export function intentOf(event: {
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
}): SelectionIntent {
  // Cmd on macOS, Ctrl elsewhere. Accepting both costs nothing and spares us a
  // platform sniff, which would be wrong under remote desktops anyway.
  return { additive: event.metaKey || event.ctrlKey, range: event.shiftKey };
}

/** Inclusive slice of `ids` between two members, in display order. */
export function rangeBetween(ids: readonly string[], from: string, to: string): string[] {
  const a = ids.indexOf(from);
  const b = ids.indexOf(to);
  if (a === -1 || b === -1) return [];
  return a <= b ? ids.slice(a, b + 1) : ids.slice(b, a + 1);
}

function union(base: readonly string[], add: readonly string[]): string[] {
  const out = new Set(base);
  for (const id of add) out.add(id);
  return [...out];
}

/**
 * Finder's click rules.
 *
 * - plain click replaces the selection and moves the anchor
 * - Cmd-click toggles one row and moves the anchor
 * - Shift-click selects the anchor..row range, leaving the anchor put so
 *   repeated Shift-clicks pivot around the same origin
 * - Cmd-Shift-click adds that range to what is already selected
 */
export function resolveClick(
  state: SelectionState,
  id: string,
  intent: SelectionIntent,
  options: { mode: SelectionMode; rowIds: readonly string[] },
): SelectionState {
  const { mode, rowIds } = options;
  if (mode === 'none') return state;
  if (mode === 'single') return { selected: [id], anchor: id };

  if (intent.range && state.anchor !== null) {
    const range = rangeBetween(rowIds, state.anchor, id);
    if (range.length === 0) return { selected: [id], anchor: id };
    return {
      selected: intent.additive ? union(state.selected, range) : range,
      anchor: state.anchor,
    };
  }

  if (intent.additive) {
    const has = state.selected.includes(id);
    return {
      selected: has ? state.selected.filter((s) => s !== id) : [...state.selected, id],
      anchor: id,
    };
  }

  return { selected: [id], anchor: id };
}

/**
 * Selection while a drag sweeps from `from` to `to`.
 *
 * `base` is whatever was selected when the drag started: empty for a plain
 * drag, so the sweep replaces, and the prior selection for a Cmd-drag, so the
 * sweep adds. Recomputing from `base` on every move is what lets the sweep
 * shrink again when the pointer comes back.
 */
export function resolveSweep(
  base: readonly string[],
  from: string,
  to: string,
  rowIds: readonly string[],
): string[] {
  const range = rangeBetween(rowIds, from, to);
  return base.length === 0 ? range : union(base, range);
}

/**
 * Selection while a drag paints across the checkbox column.
 *
 * The press toggles one row; the drag then writes that same result to every
 * row it crosses, the way dragging down a column of checkboxes behaves. `base`
 * is the selection straight after the press, so dragging back undoes the paint
 * rather than compounding it.
 */
export function resolvePaint(
  base: readonly string[],
  rowIds: readonly string[],
  from: string,
  to: string,
  select: boolean,
): string[] {
  const range = new Set(rangeBetween(rowIds, from, to));
  if (!select) return base.filter((id) => !range.has(id));
  return union(base, [...range]);
}

/**
 * Elements that own their own click. A selectable row would otherwise swallow
 * the press before a button, link or field inside a cell ever sees it.
 * `data-row-interactive` extends the list to custom widgets.
 */
const INTERACTIVE_SELECTOR =
  'a[href],button,input,select,textarea,label,[contenteditable="true"],[role="button"],[role="link"],[role="checkbox"],[role="switch"],[role="menuitem"],[role="tab"],[data-row-interactive]';

/** True when the event started on something that handles its own click. */
export function isInteractiveTarget(target: unknown, row: Element): boolean {
  if (!(target instanceof Element)) return false;
  const hit = target.closest(INTERACTIVE_SELECTOR);
  // `closest` can escape the row entirely; only matches inside it count.
  return hit !== null && hit !== row && row.contains(hit);
}
