import type { PathPoint } from './types';

export type CurveType = 'straight' | 'curved';

/** Two-decimal coordinate — keeps `d` strings ~40% smaller than full floats. */
const f = (v: number): number => Math.round(v * 100) / 100;

interface Pt {
  x: number;
  y: number;
}

function sign(x: number): number {
  return x < 0 ? -1 : 1;
}

/**
 * Fritsch–Carlson tangent for the middle of three points — the curve stays
 * monotone, so it never overshoots data. Ported from d3-shape's monotoneX
 * (ISC, Copyright 2010-2023 Mike Bostock) — see THIRD_PARTY_LICENSES.md.
 */
function slope3(p0: Pt, p1: Pt, p2: Pt): number {
  const h0 = p1.x - p0.x;
  const h1 = p2.x - p1.x;
  const s0 = (p1.y - p0.y) / (h0 || (h1 < 0 ? -0 : 0));
  const s1 = (p2.y - p1.y) / (h1 || (h0 < 0 ? -0 : 0));
  const p = (s0 * h1 + s1 * h0) / (h0 + h1);
  return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
}

/** One-sided tangent at a run's endpoint. */
function slope2(p0: Pt, p1: Pt, t: number): number {
  const h = p1.x - p0.x;
  return h ? ((3 * (p1.y - p0.y)) / h - t) / 2 : t;
}

function bezier(out: string[], p0: Pt, p1: Pt, t0: number, t1: number): void {
  const dx = (p1.x - p0.x) / 3;
  out.push(
    `C${f(p0.x + dx)},${f(p0.y + dx * t0)},${f(p1.x - dx)},${f(p1.y - dx * t1)},${f(p1.x)},${f(p1.y)}`,
  );
}

/** Append one gap-free run of points as a linear or monotone segment. */
function appendRun(out: string[], run: Pt[], curve: CurveType, move: boolean): void {
  const n = run.length;
  if (n === 0) return;
  if (move) out.push(`M${f(run[0].x)},${f(run[0].y)}`);
  else out.push(`L${f(run[0].x)},${f(run[0].y)}`);
  if (n === 1) return;

  if (curve === 'straight' || n === 2) {
    for (let i = 1; i < n; i++) out.push(`L${f(run[i].x)},${f(run[i].y)}`);
    return;
  }

  // Monotone cubic: interior tangents via slope3, endpoint tangents via slope2.
  let t0 = 0;
  let t1 = 0;
  for (let i = 1; i < n; i++) {
    if (i < n - 1) {
      t1 = slope3(run[i - 1], run[i], run[i + 1]);
    } else {
      t1 = slope2(run[n - 2], run[n - 1], t0);
    }
    if (i === 1) t0 = slope2(run[0], run[1], t1);
    bezier(out, run[i - 1], run[i], t0, t1);
    t0 = t1;
  }
}

function splitRuns(points: readonly PathPoint[]): Pt[][] {
  const runs: Pt[][] = [];
  let current: Pt[] = [];
  for (const p of points) {
    if (p === null) {
      if (current.length > 0) runs.push(current);
      current = [];
    } else {
      current.push(p);
    }
  }
  if (current.length > 0) runs.push(current);
  return runs;
}

/** SVG `d` for a (possibly gapped) polyline. Empty string when no runs. */
export function linePath(points: readonly PathPoint[], curve: CurveType = 'straight'): string {
  const out: string[] = [];
  for (const run of splitRuns(points)) appendRun(out, run, curve, true);
  return out.join('');
}

/**
 * SVG `d` for a bar with the value end rounded (dataviz spec: rounded
 * data-ends, square baseline). `end` names the rounded side: `'top'`/`'bottom'`
 * for vertical bars (positive/negative), `'right'`/`'left'` for horizontal
 * bars (positive/negative). Radius clamps to fit thin or short bars.
 */
export function barPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  end: 'top' | 'bottom' | 'left' | 'right' = 'top',
): string {
  if (width <= 0 || height <= 0) return '';
  // The two rounded corners share one edge — clamp so they can't overlap
  // along it (half that edge's length), and never exceed the other extent.
  const r =
    end === 'top' || end === 'bottom'
      ? f(Math.min(radius, width / 2, height))
      : f(Math.min(radius, height / 2, width));
  const x0 = f(x);
  const x1 = f(x + width);
  const y0 = f(y);
  const y1 = f(y + height);
  if (r <= 0) return `M${x0},${y1}L${x0},${y0}L${x1},${y0}L${x1},${y1}Z`;
  if (end === 'top') {
    return `M${x0},${y1}L${x0},${f(y + r)}Q${x0},${y0},${f(x + r)},${y0}L${f(x + width - r)},${y0}Q${x1},${y0},${x1},${f(y + r)}L${x1},${y1}Z`;
  }
  if (end === 'bottom') {
    return `M${x0},${y0}L${x1},${y0}L${x1},${f(y + height - r)}Q${x1},${y1},${f(x + width - r)},${y1}L${f(x + r)},${y1}Q${x0},${y1},${x0},${f(y + height - r)}Z`;
  }
  if (end === 'right') {
    return `M${x0},${y0}L${f(x + width - r)},${y0}Q${x1},${y0},${x1},${f(y + r)}L${x1},${f(y + height - r)}Q${x1},${y1},${f(x + width - r)},${y1}L${x0},${y1}Z`;
  }
  return `M${f(x + r)},${y0}L${x1},${y0}L${x1},${y1}L${f(x + r)},${y1}Q${x0},${y1},${x0},${f(y + height - r)}L${x0},${f(y + r)}Q${x0},${y0},${f(x + r)},${y0}Z`;
}

/**
 * SVG `d` for a filled band between a top polyline and its baseline.
 * `baseline` is either a constant y (plain areas) or the mirrored lower
 * polyline (stacked areas). Gaps split the band into separate closed loops.
 */
export function areaPath(
  top: readonly PathPoint[],
  baseline: number | readonly PathPoint[],
  curve: CurveType = 'straight',
): string {
  const out: string[] = [];
  const topRuns = splitRuns(top);
  const flat = typeof baseline === 'number';
  const bottomRuns = flat ? topRuns : splitRuns(baseline);
  // Top and bottom must gap together; mismatch means caller error.
  if (bottomRuns.length !== topRuns.length) return '';
  for (let i = 0; i < topRuns.length; i++) {
    const run = topRuns[i];
    appendRun(out, run, curve, true);
    if (flat) {
      const b = f(baseline);
      out.push(`L${f(run[run.length - 1].x)},${b}`);
      if (run.length > 1) out.push(`L${f(run[0].x)},${b}`);
    } else {
      appendRun(out, bottomRuns[i].slice().reverse(), curve, false);
    }
    out.push('Z');
  }
  return out.join('');
}
