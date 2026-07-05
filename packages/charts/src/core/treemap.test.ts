import { describe, expect, it } from 'vitest';
import { treemapLayout } from './treemap';
import type { TreemapRect } from './treemap';

const BOUNDS: TreemapRect = { x: 0, y: 0, width: 600, height: 400 };

function area(r: TreemapRect): number {
  return r.width * r.height;
}

function overlaps(a: TreemapRect, b: TreemapRect): boolean {
  const e = 0.01; // float tolerance on shared edges
  return (
    a.x + e < b.x + b.width &&
    b.x + e < a.x + a.width &&
    a.y + e < b.y + b.height &&
    b.y + e < a.y + a.height
  );
}

describe('treemapLayout', () => {
  it('assigns area proportional to value and tiles the full bounds', () => {
    const values = [6, 3, 2, 1];
    const rects = treemapLayout(values, BOUNDS);
    const total = 600 * 400;
    expect(area(rects[0])).toBeCloseTo((6 / 12) * total, 3);
    expect(area(rects[1])).toBeCloseTo((3 / 12) * total, 3);
    expect(area(rects[3])).toBeCloseTo((1 / 12) * total, 3);
    expect(rects.reduce((s, r) => s + area(r), 0)).toBeCloseTo(total, 2);
  });

  it('produces non-overlapping rects inside the bounds', () => {
    const values = [8, 7, 6, 5, 4, 3, 2, 1, 0.5];
    const rects = treemapLayout(values, BOUNDS).filter((r) => area(r) > 0);
    for (const r of rects) {
      expect(r.x).toBeGreaterThanOrEqual(-0.01);
      expect(r.y).toBeGreaterThanOrEqual(-0.01);
      expect(r.x + r.width).toBeLessThanOrEqual(600.01);
      expect(r.y + r.height).toBeLessThanOrEqual(400.01);
    }
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        expect(overlaps(rects[i], rects[j])).toBe(false);
      }
    }
  });

  it('keeps results in input order regardless of internal sorting', () => {
    const values = [1, 10, 5];
    const rects = treemapLayout(values, BOUNDS);
    // The biggest value (index 1) gets the biggest rect.
    expect(area(rects[1])).toBeGreaterThan(area(rects[2]));
    expect(area(rects[2])).toBeGreaterThan(area(rects[0]));
  });

  it('gives non-positive and non-finite values zero rects without breaking the rest', () => {
    const values = [5, 0, -2, Number.NaN, 5];
    const rects = treemapLayout(values, BOUNDS);
    expect(area(rects[1])).toBe(0);
    expect(area(rects[2])).toBe(0);
    expect(area(rects[3])).toBe(0);
    expect(area(rects[0])).toBeCloseTo((600 * 400) / 2, 2);
    expect(area(rects[4])).toBeCloseTo((600 * 400) / 2, 2);
  });

  it('keeps aspect ratios civilised for equal values (the squarify property)', () => {
    const rects = treemapLayout([1, 1, 1, 1, 1, 1], BOUNDS).filter((r) => area(r) > 0);
    for (const r of rects) {
      const ratio = Math.max(r.width / r.height, r.height / r.width);
      // A slice-and-dice layout would produce 6:1 slivers (ratio 9 at these
      // bounds); squarify keeps equal weights near square.
      expect(ratio).toBeLessThan(2.5);
    }
  });

  it('handles empty input and degenerate bounds', () => {
    expect(treemapLayout([], BOUNDS)).toEqual([]);
    const rects = treemapLayout([1, 2], { x: 0, y: 0, width: 0, height: 100 });
    expect(area(rects[0])).toBe(0);
    expect(area(rects[1])).toBe(0);
  });

  it('respects a translated origin', () => {
    const rects = treemapLayout([1], { x: 50, y: 30, width: 100, height: 80 });
    expect(rects[0]).toEqual({ x: 50, y: 30, width: 100, height: 80 });
  });
});
