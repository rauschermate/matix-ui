import { describe, expect, it } from 'vitest';
import { nice, tickIncrement, ticks } from './ticks';

describe('ticks', () => {
  it('lands on 1/2/5 multiples', () => {
    expect(ticks(0, 10, 5)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(ticks(0, 100, 10)).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    expect(ticks(0, 1, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
  });

  it('produces exact sub-integer steps (no float drift)', () => {
    expect(ticks(0, 0.3, 3)).toEqual([0, 0.1, 0.2, 0.3]);
    expect(ticks(0.1, 0.7, 6)).toEqual([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]);
  });

  it('stays inside the domain', () => {
    for (const t of ticks(0.13, 9.87, 5)) {
      expect(t).toBeGreaterThanOrEqual(0.13);
      expect(t).toBeLessThanOrEqual(9.87);
    }
  });

  it('handles negative and crossing domains', () => {
    expect(ticks(-10, 10, 4)).toEqual([-10, -5, 0, 5, 10]);
    expect(ticks(-1, -0.2, 4)).toEqual([-1, -0.8, -0.6, -0.4, -0.2]);
  });

  it('reverses for descending domains', () => {
    expect(ticks(10, 0, 5)).toEqual([10, 8, 6, 4, 2, 0]);
  });

  it('degenerate inputs', () => {
    expect(ticks(5, 5, 5)).toEqual([5]);
    expect(ticks(0, 10, 0)).toEqual([]);
    expect(ticks(0, 10, -1)).toEqual([]);
    expect(ticks(0, 10, NaN)).toEqual([]);
  });

  it('respects approximate count', () => {
    for (const count of [2, 5, 10, 20]) {
      const result = ticks(0, 87, count);
      expect(result.length).toBeGreaterThanOrEqual(Math.floor(count / 2));
      expect(result.length).toBeLessThanOrEqual(count * 2 + 1);
    }
  });
});

describe('tickIncrement', () => {
  it('returns positive steps above 1', () => {
    expect(tickIncrement(0, 100, 10)).toBe(10);
    expect(tickIncrement(0, 100, 5)).toBe(20);
  });

  it('returns negative inverse divisors below 1', () => {
    expect(tickIncrement(0, 1, 10)).toBe(-10); // step 0.1
    expect(tickIncrement(0, 1, 5)).toBe(-5); // step 0.2
  });
});

describe('nice', () => {
  it('expands to tick-aligned bounds', () => {
    expect(nice(0.13, 9.87, 10)).toEqual([0, 10]);
    expect(nice(-3.4, 12.2, 5)).toEqual([-5, 15]);
  });

  it('is idempotent on already-nice domains', () => {
    expect(nice(0, 10, 10)).toEqual([0, 10]);
  });

  it('handles fractional domains', () => {
    const [lo, hi] = nice(0.13, 0.87, 5);
    expect(lo).toBeLessThanOrEqual(0.13);
    expect(hi).toBeGreaterThanOrEqual(0.87);
    expect(lo).toBe(0);
    expect(hi).toBe(1);
  });

  it('returns the input for zero-span domains', () => {
    expect(nice(5, 5, 10)).toEqual([5, 5]);
  });
});
