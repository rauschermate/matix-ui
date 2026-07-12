import { describe, expect, it } from 'vitest';
import { stackExtent, stackSpans } from './stack';

describe('stackSpans', () => {
  it('accumulates positives upward', () => {
    const spans = stackSpans([
      [1, 2],
      [3, 4],
    ]);
    expect(spans[0]).toEqual([
      [0, 1],
      [0, 2],
    ]);
    expect(spans[1]).toEqual([
      [1, 4],
      [2, 6],
    ]);
  });

  it('accumulates negatives downward independently (diverging)', () => {
    const spans = stackSpans([
      [5, -5],
      [-2, 3],
      [1, -1],
    ]);
    expect(spans[0]).toEqual([
      [0, 5],
      [0, -5],
    ]);
    expect(spans[1]).toEqual([
      [0, -2],
      [0, 3],
    ]);
    expect(spans[2]).toEqual([
      [5, 6],
      [-5, -6],
    ]);
  });

  it('treats null as zero-height at the running total', () => {
    const spans = stackSpans([
      [1, null],
      [2, 3],
    ]);
    expect(spans[0][1]).toEqual([0, 0]);
    expect(spans[1][1]).toEqual([0, 3]);
  });

  it('treats non-finite values as zero-height spans', () => {
    const spans = stackSpans([
      [Number.NaN, 2],
      [3, Number.POSITIVE_INFINITY],
    ]);
    expect(spans[0][0]).toEqual([0, 0]);
    expect(spans[1][0]).toEqual([0, 3]);
    expect(spans[1][1]).toEqual([2, 2]);
  });

  it('empty input', () => {
    expect(stackSpans([])).toEqual([]);
  });
});

describe('stackExtent', () => {
  it('covers the full stacked span including zero', () => {
    const spans = stackSpans([
      [5, -5],
      [-2, 3],
      [1, -1],
    ]);
    expect(stackExtent(spans)).toEqual([-6, 6]);
  });

  it('all-positive stacks anchor at zero', () => {
    const spans = stackSpans([
      [1, 2],
      [3, 4],
    ]);
    expect(stackExtent(spans)).toEqual([0, 6]);
  });

  it('empty input returns [0, 0]', () => {
    expect(stackExtent([])).toEqual([0, 0]);
  });
});
