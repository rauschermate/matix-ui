/* oxlint-disable no-new-array -- preallocation in hot paths; sizes are known */
import { lttbIndices } from './lttb';
import type { ChartPoint, ChartSeries } from './types';

/** Columnar view of one series — Dates normalized to epoch ms. */
export interface ColumnarSeries {
  xs: number[];
  ys: (number | null)[];
}

/** Convert to columnar arrays once; every downstream pass is index-based. */
export function toColumnar(data: readonly ChartPoint[]): ColumnarSeries {
  const n = data.length;
  const xs = new Array<number>(n);
  const ys = new Array<number | null>(n);
  for (let i = 0; i < n; i++) {
    const p = data[i];
    xs[i] = typeof p.x === 'number' ? p.x : p.x.getTime();
    ys[i] = p.y;
  }
  return { xs, ys };
}

/** True when any series x is a Date — switches the x axis to time ticks. */
export function hasDateX(series: readonly ChartSeries[]): boolean {
  for (const s of series) {
    if (s.data.length > 0 && typeof s.data[0].x !== 'number') return true;
  }
  return false;
}

/**
 * [min, max] across all series for the chosen column, ignoring null ys.
 * Falls back to [0, 1] when there is no finite data, and widens zero-span
 * extents so scales never divide by zero.
 */
export function seriesExtent(
  columns: readonly ColumnarSeries[],
  axis: 'x' | 'y',
): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (const { xs, ys } of columns) {
    for (let i = 0; i < xs.length; i++) {
      const v = axis === 'x' ? xs[i] : ys[i];
      if (v === null || !Number.isFinite(v)) continue;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  if (min === Infinity) return [0, 1];
  if (min === max) return axis === 'y' && min !== 0 ? [0, max] : [min - 0.5, max + 0.5];
  return [min, max];
}

/**
 * Indices to keep when a series exceeds `maxPoints`. Null-y gaps split the
 * series into runs, each downsampled proportionally (LTTB assumes numeric y);
 * gap markers survive so paths still break where data is missing.
 */
export function downsampleIndices(
  xs: readonly number[],
  ys: readonly (number | null)[],
  maxPoints: number,
): number[] {
  const n = xs.length;
  if (n <= maxPoints) {
    const all = new Array<number>(n);
    for (let i = 0; i < n; i++) all[i] = i;
    return all;
  }

  // Split into gap-free runs.
  const runs: Array<[start: number, end: number]> = []; // end exclusive
  let runStart = -1;
  const gaps: number[] = [];
  for (let i = 0; i < n; i++) {
    if (ys[i] === null) {
      if (runStart >= 0) runs.push([runStart, i]);
      runStart = -1;
      gaps.push(i);
    } else if (runStart < 0) {
      runStart = i;
    }
  }
  if (runStart >= 0) runs.push([runStart, n]);

  const usable = Math.max(3, maxPoints - gaps.length);
  const total = runs.reduce((sum, [s, e]) => sum + (e - s), 0);
  const kept: number[] = [];
  for (const [s, e] of runs) {
    const runLength = e - s;
    const budget = Math.max(2, Math.round((runLength / total) * usable));
    const subXs = new Array<number>(runLength);
    const subYs = new Array<number>(runLength);
    for (let i = 0; i < runLength; i++) {
      subXs[i] = xs[s + i];
      subYs[i] = ys[s + i] as number;
    }
    for (const idx of lttbIndices(subXs, subYs, budget)) kept.push(s + idx);
  }
  for (const g of gaps) kept.push(g);
  kept.sort((a, b) => a - b);
  return kept;
}

/** Index of the sorted value nearest to `target` (binary search). */
export function bisectNearest(xs: readonly number[], target: number): number {
  const n = xs.length;
  if (n === 0) return -1;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && target - xs[lo - 1] <= xs[lo] - target) return lo - 1;
  return lo;
}
