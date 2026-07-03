import { describe, expect, it } from 'vitest';
import { areaPath, linePath } from './path';

describe('linePath', () => {
  it('builds M/L segments for linear curves', () => {
    expect(
      linePath([
        { x: 0, y: 10 },
        { x: 5, y: 20 },
        { x: 10, y: 15 },
      ]),
    ).toBe('M0,10L5,20L10,15');
  });

  it('rounds coordinates to two decimals', () => {
    expect(
      linePath([
        { x: 0.333333, y: 10.666666 },
        { x: 5.123456, y: 0.001 },
      ]),
    ).toBe('M0.33,10.67L5.12,0');
  });

  it('splits at null gaps with a new M', () => {
    const d = linePath([{ x: 0, y: 0 }, { x: 1, y: 1 }, null, { x: 3, y: 3 }, { x: 4, y: 4 }]);
    expect(d).toBe('M0,0L1,1M3,3L4,4');
  });

  it('empty input and all-null input produce an empty string', () => {
    expect(linePath([])).toBe('');
    expect(linePath([null, null])).toBe('');
  });

  it('single point produces a bare move (no zero-length line)', () => {
    expect(linePath([{ x: 5, y: 5 }])).toBe('M5,5');
  });

  it('monotone curve emits cubic beziers', () => {
    const d = linePath(
      [
        { x: 0, y: 0 },
        { x: 10, y: 100 },
        { x: 20, y: 0 },
        { x: 30, y: 100 },
      ],
      'monotone',
    );
    expect(d.startsWith('M0,0C')).toBe(true);
    expect(d.match(/C/g)).toHaveLength(3);
    expect(d).not.toContain('NaN');
  });

  it('monotone with two points falls back to a straight line', () => {
    expect(
      linePath(
        [
          { x: 0, y: 0 },
          { x: 10, y: 10 },
        ],
        'monotone',
      ),
    ).toBe('M0,0L10,10');
  });

  it('monotone never overshoots monotonically increasing data', () => {
    // Control points of a monotone segment must stay within each y-interval.
    const d = linePath(
      [
        { x: 0, y: 0 },
        { x: 10, y: 1 },
        { x: 20, y: 50 },
        { x: 30, y: 51 },
      ],
      'monotone',
    );
    const ys = [...d.matchAll(/[C,](-?[\d.]+),(-?[\d.]+)/g)].flatMap((m) => [
      parseFloat(m[2]),
    ]);
    for (const y of ys) {
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(51);
    }
  });

  it('monotone handles duplicate x without NaN', () => {
    const d = linePath(
      [
        { x: 0, y: 0 },
        { x: 0, y: 10 },
        { x: 5, y: 20 },
      ],
      'monotone',
    );
    expect(d).not.toContain('NaN');
  });
});

describe('areaPath', () => {
  it('closes against a constant baseline', () => {
    const d = areaPath(
      [
        { x: 0, y: 10 },
        { x: 10, y: 20 },
      ],
      100,
    );
    expect(d).toBe('M0,10L10,20L10,100L0,100Z');
  });

  it('closes against a lower polyline (stacked areas)', () => {
    const d = areaPath(
      [
        { x: 0, y: 10 },
        { x: 10, y: 20 },
      ],
      [
        { x: 0, y: 50 },
        { x: 10, y: 60 },
      ],
    );
    expect(d).toBe('M0,10L10,20L10,60L0,50Z');
  });

  it('gaps split into separate closed loops', () => {
    const d = areaPath([{ x: 0, y: 1 }, null, { x: 2, y: 3 }], 10);
    expect(d).toBe('M0,1L0,10ZM2,3L2,10Z');
  });

  it('mismatched top/bottom gap structure returns empty (caller error)', () => {
    expect(
      areaPath(
        [{ x: 0, y: 1 }, null, { x: 2, y: 3 }],
        [
          { x: 0, y: 5 },
          { x: 2, y: 6 },
        ],
      ),
    ).toBe('');
  });

  it('empty input produces an empty string', () => {
    expect(areaPath([], 10)).toBe('');
  });
});
