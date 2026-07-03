import { describe, expect, it } from 'vitest';
import { lttbIndices } from './lttb';

function series(n: number, fn: (i: number) => number): { xs: number[]; ys: number[] } {
  const xs = new Array<number>(n);
  const ys = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    xs[i] = i;
    ys[i] = fn(i);
  }
  return { xs, ys };
}

describe('lttbIndices', () => {
  it('returns all indices when under threshold', () => {
    const { xs, ys } = series(10, (i) => i);
    expect(lttbIndices(xs, ys, 20)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(lttbIndices(xs, ys, 10)).toHaveLength(10);
  });

  it('returns exactly threshold indices when downsampling', () => {
    const { xs, ys } = series(10_000, (i) => Math.sin(i / 100));
    expect(lttbIndices(xs, ys, 500)).toHaveLength(500);
  });

  it('always keeps first and last points', () => {
    const { xs, ys } = series(1_000, (i) => Math.cos(i / 10));
    const kept = lttbIndices(xs, ys, 50);
    expect(kept[0]).toBe(0);
    expect(kept[kept.length - 1]).toBe(999);
  });

  it('indices are strictly ascending (valid polyline order)', () => {
    const { xs, ys } = series(5_000, (i) => Math.sin(i / 37) * 100 + (i % 13));
    const kept = lttbIndices(xs, ys, 200);
    for (let i = 1; i < kept.length; i++) {
      expect(kept[i]).toBeGreaterThan(kept[i - 1]);
    }
  });

  it('preserves extreme outliers (the whole point of LTTB)', () => {
    const { xs, ys } = series(10_000, (i) => Math.sin(i / 100));
    ys[3_333] = 1_000; // massive spike
    ys[6_666] = -1_000;
    const kept = new Set(lttbIndices(xs, ys, 100));
    expect(kept.has(3_333)).toBe(true);
    expect(kept.has(6_666)).toBe(true);
  });

  it('threshold below 3 keeps everything (cannot form triangles)', () => {
    const { xs, ys } = series(100, (i) => i);
    expect(lttbIndices(xs, ys, 2)).toHaveLength(100);
  });

  it('handles flat data without NaN', () => {
    const { xs, ys } = series(1_000, () => 42);
    const kept = lttbIndices(xs, ys, 10);
    expect(kept).toHaveLength(10);
    for (const idx of kept) expect(Number.isInteger(idx)).toBe(true);
  });

  it('100k points downsample in well under a frame budget', () => {
    const { xs, ys } = series(100_000, (i) => Math.sin(i / 500) * 50 + Math.random());
    const start = performance.now();
    const kept = lttbIndices(xs, ys, 2_000);
    const elapsed = performance.now() - start;
    expect(kept).toHaveLength(2_000);
    expect(elapsed).toBeLessThan(50);
  });
});
