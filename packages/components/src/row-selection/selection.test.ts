import { describe, expect, it } from 'vitest';
import {
  intentOf,
  isInteractiveTarget,
  rangeBetween,
  resolveClick,
  resolvePaint,
  resolveSweep,
  type SelectionState,
} from './selection';

const IDS = ['a', 'b', 'c', 'd', 'e'];
const plain = { additive: false, range: false };
const cmd = { additive: true, range: false };
const shift = { additive: false, range: true };
const cmdShift = { additive: true, range: true };
const multiple = { mode: 'multiple' as const, rowIds: IDS };

const at = (selected: string[], anchor: string | null): SelectionState => ({ selected, anchor });

describe('intentOf', () => {
  it('reads Cmd and Ctrl as the same additive gesture', () => {
    expect(intentOf({ metaKey: true, ctrlKey: false, shiftKey: false }).additive).toBe(true);
    expect(intentOf({ metaKey: false, ctrlKey: true, shiftKey: false }).additive).toBe(true);
    expect(intentOf({ metaKey: false, ctrlKey: false, shiftKey: true })).toEqual({
      additive: false,
      range: true,
    });
  });
});

describe('rangeBetween', () => {
  it('is inclusive and order-independent', () => {
    expect(rangeBetween(IDS, 'b', 'd')).toEqual(['b', 'c', 'd']);
    expect(rangeBetween(IDS, 'd', 'b')).toEqual(['b', 'c', 'd']);
    expect(rangeBetween(IDS, 'c', 'c')).toEqual(['c']);
  });

  it('is empty when an endpoint is not a row', () => {
    expect(rangeBetween(IDS, 'b', 'zz')).toEqual([]);
  });
});

describe('resolveClick', () => {
  it('replaces the selection on a plain click and moves the anchor', () => {
    expect(resolveClick(at(['a', 'b'], 'a'), 'd', plain, multiple)).toEqual({
      selected: ['d'],
      anchor: 'd',
    });
  });

  it('toggles one row on Cmd-click, keeping the rest', () => {
    expect(resolveClick(at(['a', 'b'], 'a'), 'd', cmd, multiple)).toEqual({
      selected: ['a', 'b', 'd'],
      anchor: 'd',
    });
    expect(resolveClick(at(['a', 'b'], 'a'), 'b', cmd, multiple)).toEqual({
      selected: ['a'],
      anchor: 'b',
    });
  });

  it('extends from the anchor on Shift-click and leaves the anchor put', () => {
    const first = resolveClick(at(['b'], 'b'), 'd', shift, multiple);
    expect(first).toEqual({ selected: ['b', 'c', 'd'], anchor: 'b' });
    // Pivoting around the same anchor is why Shift-click keeps it.
    expect(resolveClick(first, 'a', shift, multiple)).toEqual({
      selected: ['a', 'b'],
      anchor: 'b',
    });
  });

  it('adds the range to the selection on Cmd-Shift-click', () => {
    expect(resolveClick(at(['e'], 'b'), 'c', cmdShift, multiple)).toEqual({
      selected: ['e', 'b', 'c'],
      anchor: 'b',
    });
  });

  it('falls back to a plain click when Shift has no anchor', () => {
    expect(resolveClick(at([], null), 'c', shift, multiple)).toEqual({
      selected: ['c'],
      anchor: 'c',
    });
  });

  it('selects exactly one row in single mode, whatever the modifiers', () => {
    const single = { mode: 'single' as const, rowIds: IDS };
    expect(resolveClick(at(['a'], 'a'), 'c', cmd, single)).toEqual({
      selected: ['c'],
      anchor: 'c',
    });
    expect(resolveClick(at(['a'], 'a'), 'c', shift, single)).toEqual({
      selected: ['c'],
      anchor: 'c',
    });
  });

  it('changes nothing in none mode', () => {
    const state = at(['a'], 'a');
    expect(resolveClick(state, 'c', plain, { mode: 'none', rowIds: IDS })).toBe(state);
  });
});

describe('resolveSweep', () => {
  it('replaces when the drag started from an empty base', () => {
    expect(resolveSweep([], 'b', 'd', IDS)).toEqual(['b', 'c', 'd']);
  });

  it('shrinks again when the pointer comes back', () => {
    expect(resolveSweep([], 'b', 'c', IDS)).toEqual(['b', 'c']);
  });

  it('adds to the base when the drag started additively', () => {
    expect(resolveSweep(['e'], 'b', 'c', IDS)).toEqual(['e', 'b', 'c']);
  });

  it('does not duplicate rows already in the base', () => {
    expect(resolveSweep(['b'], 'b', 'c', IDS)).toEqual(['b', 'c']);
  });
});

describe('resolvePaint', () => {
  it('adds the swept range when painting selection on', () => {
    expect(resolvePaint(['b'], IDS, 'b', 'd', true)).toEqual(['b', 'c', 'd']);
  });

  it('removes the swept range when painting selection off', () => {
    expect(resolvePaint(['a', 'b', 'c', 'd'], IDS, 'b', 'c', false)).toEqual(['a', 'd']);
  });

  it('leaves rows outside the range alone', () => {
    expect(resolvePaint(['e'], IDS, 'a', 'b', true)).toEqual(['e', 'a', 'b']);
  });

  it('shrinks back when the drag returns toward the origin', () => {
    expect(resolvePaint(['b'], IDS, 'b', 'b', true)).toEqual(['b']);
  });
});

describe('isInteractiveTarget', () => {
  function build(inner: string) {
    const row = document.createElement('tr');
    row.innerHTML = `<td>${inner}</td>`;
    document.body.append(row);
    return row;
  }

  it('is true for a button inside the row', () => {
    const row = build('<button type="button">Edit</button>');
    expect(isInteractiveTarget(row.querySelector('button'), row)).toBe(true);
  });

  it('is true for an element opted in with data-row-interactive', () => {
    const row = build('<span data-row-interactive><i>x</i></span>');
    expect(isInteractiveTarget(row.querySelector('i'), row)).toBe(true);
  });

  it('is false for ordinary cell text', () => {
    const row = build('<span>Alice</span>');
    expect(isInteractiveTarget(row.querySelector('span'), row)).toBe(false);
  });

  it('is false for a link without an href, which is not focusable', () => {
    const row = build('<a>no href</a>');
    expect(isInteractiveTarget(row.querySelector('a'), row)).toBe(false);
  });

  it('is false when the row itself is the match', () => {
    const row = document.createElement('tr');
    row.setAttribute('role', 'button');
    document.body.append(row);
    expect(isInteractiveTarget(row, row)).toBe(false);
  });

  it('is false for a non-element target', () => {
    expect(isInteractiveTarget(null, document.createElement('tr'))).toBe(false);
  });
});
