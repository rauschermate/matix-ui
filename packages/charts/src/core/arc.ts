import { polarToCartesian, TAU } from './polar';

/** Two-decimal coordinate — keeps `d` strings compact (see path.ts). */
const f = (v: number): number => Math.round(v * 100) / 100;

/** Sweeps within one part in a million of a full turn render as full circles. */
const FULL_CIRCLE_EPSILON = TAU * 1e-6;

export interface ArcOptions {
  cx: number;
  cy: number;
  /** 0 for a pie slice; > 0 for a donut / ring segment. */
  innerRadius: number;
  outerRadius: number;
  /** Radians, 0 = 12 o'clock, clockwise. */
  startAngle: number;
  endAngle: number;
  /**
   * Angular gap (radians) taken equally from both edges of the sector.
   * Constant-angle padding: the gap widens slightly toward the outer
   * radius, which reads as a clean separation at donut ring widths.
   * A sector narrower than its padding collapses and returns ''.
   */
  padAngle?: number;
}

/** One `A` command. SVG arcs are y-down, so clockwise sweep = flag 1. */
function arcSegment(r: number, end: { x: number; y: number }, largeArc: boolean, sweep: 0 | 1) {
  return `A${f(r)},${f(r)},0,${largeArc ? 1 : 0},${sweep},${f(end.x)},${f(end.y)}`;
}

/** Full ring (or disc when innerRadius = 0) as two half-turn arcs per edge. */
function fullCirclePath(cx: number, cy: number, innerRadius: number, outerRadius: number): string {
  const oTop = polarToCartesian(cx, cy, outerRadius, 0);
  const oBottom = polarToCartesian(cx, cy, outerRadius, Math.PI);
  let d =
    `M${f(oTop.x)},${f(oTop.y)}` +
    arcSegment(outerRadius, oBottom, false, 1) +
    arcSegment(outerRadius, oTop, false, 1) +
    'Z';
  if (innerRadius > 0) {
    // Inner edge wound counterclockwise so the nonzero fill rule cuts a hole.
    const iTop = polarToCartesian(cx, cy, innerRadius, 0);
    const iBottom = polarToCartesian(cx, cy, innerRadius, Math.PI);
    d +=
      `M${f(iTop.x)},${f(iTop.y)}` +
      arcSegment(innerRadius, iBottom, false, 0) +
      arcSegment(innerRadius, iTop, false, 0) +
      'Z';
  }
  return d;
}

/**
 * SVG `d` for a filled annular sector (donut segment) or circular sector
 * (pie slice, innerRadius 0). Handles the full-circle case as a ring/disc.
 * Returns '' for degenerate geometry (zero sweep, non-positive radius,
 * sector consumed by its own padding).
 */
export function arcPath(options: ArcOptions): string {
  const { cx, cy, innerRadius, outerRadius, padAngle = 0 } = options;
  const sweep = Math.min(TAU, options.endAngle - options.startAngle);
  if (outerRadius <= 0 || sweep <= 0 || innerRadius < 0 || innerRadius >= outerRadius) return '';

  if (sweep >= TAU - FULL_CIRCLE_EPSILON && padAngle <= 0) {
    return fullCirclePath(cx, cy, innerRadius, outerRadius);
  }

  const pad = Math.max(0, padAngle) / 2;
  const a0 = options.startAngle + pad;
  const a1 = options.startAngle + sweep - pad;
  if (a1 - a0 <= 0) return '';
  const largeArc = a1 - a0 > Math.PI;

  const outerStart = polarToCartesian(cx, cy, outerRadius, a0);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, a1);
  const outer =
    `M${f(outerStart.x)},${f(outerStart.y)}` + arcSegment(outerRadius, outerEnd, largeArc, 1);

  if (innerRadius <= 0) {
    return `${outer}L${f(cx)},${f(cy)}Z`;
  }
  const innerEnd = polarToCartesian(cx, cy, innerRadius, a1);
  const innerStart = polarToCartesian(cx, cy, innerRadius, a0);
  return (
    `${outer}L${f(innerEnd.x)},${f(innerEnd.y)}` +
    arcSegment(innerRadius, innerStart, largeArc, 0) +
    'Z'
  );
}

/**
 * SVG `d` for an unclosed arc **line** at a single radius — the stroked-arc
 * primitive behind radial bars and gauge tracks, where `stroke-width`
 * carries the ring thickness and `stroke-linecap: round` caps the ends.
 * Full turns close back on the start point.
 */
export function arcLinePath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const sweep = Math.min(TAU, endAngle - startAngle);
  if (radius <= 0 || sweep <= 0) return '';
  const start = polarToCartesian(cx, cy, radius, startAngle);
  if (sweep >= TAU - FULL_CIRCLE_EPSILON) {
    const opposite = polarToCartesian(cx, cy, radius, startAngle + Math.PI);
    return (
      `M${f(start.x)},${f(start.y)}` +
      arcSegment(radius, opposite, false, 1) +
      arcSegment(radius, start, false, 1)
    );
  }
  const end = polarToCartesian(cx, cy, radius, startAngle + sweep);
  return `M${f(start.x)},${f(start.y)}` + arcSegment(radius, end, sweep > Math.PI, 1);
}

/** Midpoint of a sector — tooltip and label anchor. */
export function arcCentroid(options: ArcOptions): { x: number; y: number } {
  const midAngle = (options.startAngle + options.endAngle) / 2;
  const midRadius = (options.innerRadius + options.outerRadius) / 2;
  return polarToCartesian(options.cx, options.cy, midRadius, midAngle);
}
