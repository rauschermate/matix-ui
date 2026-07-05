import { polarToCartesian, TAU } from './polar';

/** Two-decimal coordinate — keeps `d` strings compact (see path.ts). */
const f = (v: number): number => Math.round(v * 100) / 100;

/** Sweeps within one part in a million of a full turn render as full circles. */
const FULL_CIRCLE_EPSILON = TAU * 1e-6;

/** One `A` command. SVG arcs are y-down, so clockwise sweep = flag 1. */
function arcSegment(r: number, end: { x: number; y: number }, largeArc: boolean, sweep: 0 | 1) {
  return `A${f(r)},${f(r)},0,${largeArc ? 1 : 0},${sweep},${f(end.x)},${f(end.y)}`;
}

/**
 * SVG `d` for an unclosed arc **line** at a single radius — the stroked-arc
 * primitive behind every radial chart. `stroke-width` carries the ring
 * thickness (a pie slice is just a stroke as thick as the radius, a donut
 * slice a thinner band), so slices and rings can draw in by animating
 * `stroke-dashoffset`. Full turns close back on the start point.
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
