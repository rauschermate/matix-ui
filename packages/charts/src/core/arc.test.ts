import { describe, expect, it } from 'vitest';
import { arcCentroid, arcLinePath, arcPath } from './arc';
import { degreesToRadians, polarToCartesian, TAU } from './polar';

const HALF = Math.PI;
const QUARTER = Math.PI / 2;

/**
 * Endpoint coordinate pairs parsed from a `d` string, in command order.
 * A commands embed rx,ry,rotation,flags before the endpoint, so walk
 * command-by-command instead of pairing raw numbers.
 */
function coords(d: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const commands = d.match(/[MLA][^MLAZ]*/g) ?? [];
  for (const cmd of commands) {
    const n = (cmd.slice(1).match(/-?\d+\.?\d*/g) ?? []).map(Number);
    if (cmd[0] === 'A') out.push([n[n.length - 2], n[n.length - 1]]);
    else out.push([n[0], n[1]]);
  }
  return out;
}

describe('polarToCartesian', () => {
  it('places angle 0 at 12 o’clock and sweeps clockwise', () => {
    expect(polarToCartesian(0, 0, 10, 0)).toEqual({ x: 0, y: -10 });
    const east = polarToCartesian(0, 0, 10, QUARTER);
    expect(east.x).toBeCloseTo(10);
    expect(east.y).toBeCloseTo(0);
    const south = polarToCartesian(0, 0, 10, HALF);
    expect(south.x).toBeCloseTo(0);
    expect(south.y).toBeCloseTo(10);
  });

  it('converts degrees to radians', () => {
    expect(degreesToRadians(180)).toBeCloseTo(Math.PI);
    expect(degreesToRadians(-90)).toBeCloseTo(-QUARTER);
  });
});

describe('arcPath', () => {
  it('draws a pie slice through the center when innerRadius is 0', () => {
    const d = arcPath({
      cx: 50,
      cy: 50,
      innerRadius: 0,
      outerRadius: 40,
      startAngle: 0,
      endAngle: QUARTER,
    });
    // Starts at top of circle, arcs to the east point, closes via center.
    expect(d.startsWith('M50,10')).toBe(true);
    expect(d).toContain('L50,50Z');
    expect(d.match(/A/g)).toHaveLength(1);
  });

  it('draws an annular sector with a counter-wound inner edge', () => {
    const d = arcPath({
      cx: 0,
      cy: 0,
      innerRadius: 20,
      outerRadius: 40,
      startAngle: 0,
      endAngle: HALF,
    });
    const arcs = d.match(/A[^MLAZ]*/g)!;
    expect(arcs).toHaveLength(2);
    // Outer sweeps clockwise (flag 1), inner returns counterclockwise (flag 0).
    expect(arcs[0]).toMatch(/A40,40,0,0,1/);
    expect(arcs[1]).toMatch(/A20,20,0,0,0/);
    expect(d.endsWith('Z')).toBe(true);
  });

  it('uses the large-arc flag past a half turn', () => {
    const d = arcPath({
      cx: 0,
      cy: 0,
      innerRadius: 0,
      outerRadius: 10,
      startAngle: 0,
      endAngle: HALF * 1.5,
    });
    expect(d).toMatch(/A10,10,0,1,1/);
  });

  it('renders a full circle as a disc and a full ring with a hole', () => {
    const disc = arcPath({
      cx: 0,
      cy: 0,
      innerRadius: 0,
      outerRadius: 10,
      startAngle: 0,
      endAngle: TAU,
    });
    expect(disc.match(/M/g)).toHaveLength(1);
    expect(disc.match(/A/g)).toHaveLength(2);

    const ring = arcPath({
      cx: 0,
      cy: 0,
      innerRadius: 5,
      outerRadius: 10,
      startAngle: 0,
      endAngle: TAU,
    });
    // Two subpaths: outer clockwise, inner counterclockwise.
    expect(ring.match(/M/g)).toHaveLength(2);
    expect(ring).toMatch(/A5,5,0,0,0/);
  });

  it('shrinks both edges by half the pad angle', () => {
    const padded = arcPath({
      cx: 0,
      cy: 0,
      innerRadius: 0,
      outerRadius: 100,
      startAngle: 0,
      endAngle: QUARTER,
      padAngle: 0.2,
    });
    const start = coords(padded)[0];
    const expected = polarToCartesian(0, 0, 100, 0.1);
    expect(start[0]).toBeCloseTo(expected.x, 1);
    expect(start[1]).toBeCloseTo(expected.y, 1);
  });

  it('returns empty for degenerate sectors', () => {
    const base = { cx: 0, cy: 0, innerRadius: 0, outerRadius: 10 };
    expect(arcPath({ ...base, startAngle: 1, endAngle: 1 })).toBe('');
    expect(arcPath({ ...base, startAngle: 1, endAngle: 0.5 })).toBe('');
    expect(arcPath({ ...base, outerRadius: 0, startAngle: 0, endAngle: 1 })).toBe('');
    expect(arcPath({ ...base, innerRadius: 12, startAngle: 0, endAngle: 1 })).toBe('');
    // Padding wider than the sector consumes it entirely.
    expect(arcPath({ ...base, startAngle: 0, endAngle: 0.1, padAngle: 0.2 })).toBe('');
  });
});

describe('arcLinePath', () => {
  it('draws a single unclosed arc for partial sweeps', () => {
    const d = arcLinePath(50, 50, 40, 0, QUARTER);
    expect(d.startsWith('M50,10')).toBe(true);
    expect(d.match(/A/g)).toHaveLength(1);
    expect(d.endsWith('Z')).toBe(false);
  });

  it('splits full turns into two half arcs that close the loop', () => {
    const d = arcLinePath(0, 0, 10, 0, TAU);
    expect(d.match(/A/g)).toHaveLength(2);
    const pts = coords(d);
    // Ends back at the start point.
    expect(pts[pts.length - 1][0]).toBeCloseTo(pts[0][0], 1);
    expect(pts[pts.length - 1][1]).toBeCloseTo(pts[0][1], 1);
  });

  it('returns empty for degenerate arcs', () => {
    expect(arcLinePath(0, 0, 0, 0, 1)).toBe('');
    expect(arcLinePath(0, 0, 10, 1, 1)).toBe('');
  });
});

describe('arcCentroid', () => {
  it('sits at the angular and radial midpoint', () => {
    const c = arcCentroid({
      cx: 0,
      cy: 0,
      innerRadius: 20,
      outerRadius: 40,
      startAngle: 0,
      endAngle: HALF,
    });
    const expected = polarToCartesian(0, 0, 30, QUARTER);
    expect(c.x).toBeCloseTo(expected.x);
    expect(c.y).toBeCloseTo(expected.y);
  });
});
