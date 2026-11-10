/* oxlint-disable no-new-array -- preallocation in hot paths; sizes are known */
import { lttbIndices } from './lttb';
import type { ChartPoint, ChartSeries } from './types';

/** Columnar view of one series — Dates normalized to epoch ms, categories to positions. */
export interface ColumnarSeries {
  xs: number[];
  ys: (number | null)[];
}

/**
 * Convert to columnar arrays once; every downstream pass is index-based.
 * String x values map through `categories` to their position. Without a
 * map, a string x takes its point index.
 */
export function toColumnar(
  data: readonly ChartPoint[],
  categories?: ReadonlyMap<string, number>,
): ColumnarSeries {
  const n = data.length;
  const xs = new Array<number>(n);
  const ys = new Array<number | null>(n);
  for (let i = 0; i < n; i++) {
    const p = data[i];
    const x = p.x;
    xs[i] =
      typeof x === 'number' ? x : typeof x === 'string' ? (categories?.get(x) ?? i) : x.getTime();
    ys[i] = p.y != null && Number.isFinite(p.y) ? p.y : null;
  }
  return { xs, ys };
}

/** True when any series x is a Date — switches the x axis to time ticks. */
export function hasDateX(series: readonly ChartSeries[]): boolean {
  for (const s of series) {
    if (s.data.length > 0 && s.data[0].x instanceof Date) return true;
  }
  return false;
}

/**
 * The string x values across all series, in order of first use, or null
 * when the x axis is not categorical. A category that only a later series
 * uses goes after the ones before it.
 */
export function categoryXs(series: readonly ChartSeries[]): string[] | null {
  let categorical = false;
  const seen = new Set<string>();
  for (const s of series) {
    if (s.data.length === 0 || typeof s.data[0].x !== 'string') continue;
    categorical = true;
    for (const point of s.data) {
      if (typeof point.x === 'string') seen.add(point.x);
    }
  }
  return categorical ? Array.from(seen) : null;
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
  // Constant series: anchor y at zero on the side the value sits, so the
  // domain always ascends ([min, 0] for negatives — [0, max] would invert).
  if (min === max) {
    if (axis === 'y' && min !== 0) return min < 0 ? [min, 0] : [0, max];
    return [min - 0.5, max + 0.5];
  }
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

  // Split into gap-free runs. One null per gap cluster is enough to break
  // the path — keeping every consecutive null would inflate the budget.
  const runs: Array<[start: number, end: number]> = []; // end exclusive
  let runStart = -1;
  const gapMarkers: number[] = [];
  for (let i = 0; i < n; i++) {
    if (ys[i] === null) {
      if (runStart >= 0) runs.push([runStart, i]);
      runStart = -1;
      if (i === 0 || ys[i - 1] !== null) gapMarkers.push(i);
    } else if (runStart < 0) {
      runStart = i;
    }
  }
  if (runStart >= 0) runs.push([runStart, n]);

  const usable = Math.max(3, maxPoints - gapMarkers.length);
  const total = runs.reduce((sum, [s, e]) => sum + (e - s), 0);
  const kept: number[] = [];
  for (const [s, e] of runs) {
    const runLength = e - s;
    const budget = Math.max(2, Math.round((runLength / total) * usable));
    if (budget >= runLength) {
      for (let i = s; i < e; i++) kept.push(i);
    } else if (budget < 3) {
      // lttbIndices treats thresholds < 3 as "keep all" — a starved run
      // must degrade to its endpoints instead of dodging the budget.
      kept.push(s, e - 1);
    } else {
      const subXs = new Array<number>(runLength);
      const subYs = new Array<number>(runLength);
      for (let i = 0; i < runLength; i++) {
        subXs[i] = xs[s + i];
        subYs[i] = ys[s + i] as number;
      }
      for (const idx of lttbIndices(subXs, subYs, budget)) kept.push(s + idx);
    }
  }
  for (const g of gapMarkers) kept.push(g);
  kept.sort((a, b) => a - b);

  // Backstop for pathological gap counts (more runs than the budget allows):
  // thin uniformly. Some gap markers may drop, merging adjacent runs — at
  // this density individual gaps are subpixel anyway.
  if (kept.length > maxPoints) {
    const last = kept.length - 1;
    const thinned = new Array<number>(maxPoints);
    for (let i = 0; i < maxPoints; i++) {
      thinned[i] = kept[Math.round((i * last) / (maxPoints - 1))];
    }
    return thinned;
  }
  return kept;
}

/**
 * One bounded index set for aligned series. Each series receives an equal
 * share of the point budget, then its LTTB candidates are merged. This keeps
 * secondary-series features eligible for selection while preserving the
 * shared indices required by stacked geometry and cross-series hover.
 */
export function downsampleSharedIndices(
  columns: readonly ColumnarSeries[],
  maxPoints: number,
): number[] {
  if (columns.length === 0) return [];

  const length = columns[0].xs.length;
  if (length <= maxPoints) {
    const all = new Array<number>(length);
    for (let i = 0; i < length; i++) all[i] = i;
    return all;
  }

  const budget = Math.max(3, Math.floor(maxPoints));
  const perSeriesBudget = Math.max(3, Math.floor(budget / columns.length));
  const candidates = new Set<number>();
  for (const { xs, ys } of columns) {
    for (const index of downsampleIndices(xs, ys, perSeriesBudget)) {
      if (index < length) candidates.add(index);
    }
  }

  const kept = Array.from(candidates).sort((a, b) => a - b);
  if (kept.length <= budget) return kept;

  // This only applies when the series count is too large to give every layer
  // three LTTB points. Keep the shared endpoints and thin the middle evenly.
  const thinned = new Array<number>(budget);
  const last = kept.length - 1;
  for (let i = 0; i < budget; i++) {
    thinned[i] = kept[Math.round((i * last) / (budget - 1))];
  }
  return thinned;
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
