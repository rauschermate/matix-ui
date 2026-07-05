import { describe, expect, it } from 'vitest';
import { arcLinePath } from './arc';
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

describe('arcLinePath', () => {
  it('draws a single unclosed arc for partial sweeps', () => {
    const d = arcLinePath(50, 50, 40, 0, QUARTER);
    expect(d.startsWith('M50,10')).toBe(true);
    expect(d.match(/A/g)).toHaveLength(1);
    expect(d.endsWith('Z')).toBe(false);
  });

  it('uses the large-arc flag past a half turn', () => {
    const d = arcLinePath(0, 0, 10, 0, HALF * 1.5);
    expect(d).toMatch(/A10,10,0,1,1/);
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
