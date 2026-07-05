import { describe, expect, it } from 'vitest';
import { linearScale } from './linear-scale';

describe('linearScale', () => {
  it('maps domain to range linearly', () => {
    const s = linearScale([0, 100], [0, 500]);
    expect(s(0)).toBe(0);
    expect(s(50)).toBe(250);
    expect(s(100)).toBe(500);
  });

  it('supports inverted ranges (SVG y axis)', () => {
    const s = linearScale([0, 100], [300, 0]);
    expect(s(0)).toBe(300);
    expect(s(100)).toBe(0);
    expect(s(25)).toBe(225);
  });

  it('extrapolates outside the domain', () => {
    const s = linearScale([0, 10], [0, 100]);
    expect(s(-5)).toBe(-50);
    expect(s(20)).toBe(200);
  });

  it('inverts positions back to values', () => {
    const s = linearScale([0, 100], [300, 0]);
    expect(s.invert(300)).toBe(0);
    expect(s.invert(0)).toBe(100);
    expect(s.invert(s(37))).toBeCloseTo(37);
  });

  it('zero-span domain maps to range midpoint and inverts to d0', () => {
    const s = linearScale([5, 5], [0, 100]);
    expect(s(5)).toBe(50);
    expect(s(999)).toBe(50);
    expect(s.invert(50)).toBe(5);
  });

  it('nice option expands the domain', () => {
    const s = linearScale([0.13, 9.87], [0, 100], { nice: true, tickCount: 10 });
    expect(s.domain).toEqual([0, 10]);
    expect(s(0)).toBe(0);
    expect(s(10)).toBe(100);
  });

  it('nice preserves descending domains', () => {
    const s = linearScale([9.87, 0.13], [0, 100], { nice: true, tickCount: 10 });
    expect(s.domain).toEqual([10, 0]);
  });

  it('ticks come from the (possibly niced) domain', () => {
    const s = linearScale([0, 10], [0, 100]);
    expect(s.ticks(5)).toEqual([0, 2, 4, 6, 8, 10]);
    const descending = linearScale([10, 0], [0, 100]);
    expect(descending.ticks(5)).toEqual([10, 8, 6, 4, 2, 0]);
  });

  it('exposes domain and range', () => {
    const s = linearScale([1, 2], [3, 4]);
    expect(s.domain).toEqual([1, 2]);
    expect(s.range).toEqual([3, 4]);
  });
});
