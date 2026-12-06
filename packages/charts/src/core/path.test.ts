import { describe, expect, it } from 'vitest';
import { areaPath, barPath, linePath } from './path';

describe('linePath', () => {
  it('builds M/L segments for straight curves', () => {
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

  it('curved emits cubic beziers (monotone cubic)', () => {
    const d = linePath(
      [
        { x: 0, y: 0 },
        { x: 10, y: 100 },
        { x: 20, y: 0 },
        { x: 30, y: 100 },
      ],
      'curved',
    );
    expect(d.startsWith('M0,0C')).toBe(true);
    expect(d.match(/C/g)).toHaveLength(3);
    expect(d).not.toContain('NaN');
  });

  it('curved with two points falls back to a straight line', () => {
    expect(
      linePath(
        [
          { x: 0, y: 0 },
          { x: 10, y: 10 },
        ],
        'curved',
      ),
    ).toBe('M0,0L10,10');
  });

  it('curved never overshoots monotonically increasing data', () => {
    // Control points of a monotone segment must stay within each y-interval.
    const d = linePath(
      [
        { x: 0, y: 0 },
        { x: 10, y: 1 },
        { x: 20, y: 50 },
        { x: 30, y: 51 },
      ],
      'curved',
    );
    const ys = [...d.matchAll(/[C,](-?[\d.]+),(-?[\d.]+)/g)].flatMap((m) => [parseFloat(m[2])]);
    for (const y of ys) {
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(51);
    }
  });

  it('curved handles duplicate x without NaN', () => {
    const d = linePath(
      [
        { x: 0, y: 0 },
        { x: 0, y: 10 },
        { x: 5, y: 20 },
      ],
      'curved',
    );
    expect(d).not.toContain('NaN');
  });
});

describe('barPath', () => {
  it('rounds only the top for positive bars', () => {
    const d = barPath(10, 20, 30, 40, 4, 'top');
    expect(d.startsWith('M10,60L10,24Q10,20,14,20')).toBe(true);
    expect(d.endsWith('L40,60Z')).toBe(true);
  });

  it('rounds only the bottom for negative bars', () => {
    const d = barPath(10, 20, 30, 40, 4, 'bottom');
    expect(d.startsWith('M10,20L40,20')).toBe(true);
    expect(d).toContain('Q40,60');
  });

  it('clamps radius to half width and to height', () => {
    // width 6 → r 3; height 2 → r 2
    expect(barPath(0, 0, 6, 100, 10)).toContain('Q0,0,3,0');
    expect(barPath(0, 0, 100, 2, 10)).toContain('Q0,0,2,0');
  });

  it('zero radius produces a plain rect path', () => {
    expect(barPath(0, 0, 10, 10, 0)).toBe('M0,10L0,0L10,0L10,10Z');
  });

  it('degenerate sizes return empty', () => {
    expect(barPath(0, 0, 0, 10, 4)).toBe('');
    expect(barPath(0, 0, 10, 0, 4)).toBe('');
    expect(barPath(0, 0, -5, 10, 4)).toBe('');
  });

  it('rounds only the right for positive horizontal bars', () => {
    const d = barPath(10, 20, 30, 40, 4, 'right');
    expect(d).toBe('M10,20L36,20Q40,20,40,24L40,56Q40,60,36,60L10,60Z');
  });

  it('rounds only the left for negative horizontal bars', () => {
    const d = barPath(10, 20, 30, 40, 4, 'left');
    expect(d).toBe('M14,20L40,20L40,60L14,60Q10,60,10,56L10,24Q10,20,14,20Z');
  });

  it('clamps horizontal-end radius to half height and to width', () => {
    // height 6 → r 3; width 2 → r 2
    expect(barPath(0, 0, 100, 6, 10, 'right')).toContain('Q100,0,100,3');
    expect(barPath(0, 0, 2, 100, 10, 'right')).toContain('Q2,0,2,2');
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

  const wave = [
    { x: 0, y: 10 },
    { x: 10, y: 60 },
    { x: 20, y: 30 },
    { x: 30, y: 80 },
  ];

  it('closes a straight run with two baseline segments', () => {
    expect(areaPath(wave, 100)).toBe('M0,10L10,60L20,30L30,80L30,100L0,100Z');
  });

  it('closes a curved run with straight baseline segments, not curves', () => {
    const d = areaPath(wave, 100, 'curved');
    expect(d).toBe(`${linePath(wave, 'curved')}L30,100L0,100Z`);
  });

  it('single-point runs drop to the baseline once', () => {
    expect(areaPath([{ x: 5, y: 5 }], 100)).toBe('M5,5L5,100Z');
    expect(areaPath([{ x: 5, y: 5 }], 100, 'curved')).toBe('M5,5L5,100Z');
  });

  it('formats the baseline like other coordinates', () => {
    expect(areaPath([{ x: 0.004, y: 1 }], 99.999)).toBe('M0,1L0,100Z');
  });

  // A flat polyline baseline takes the general path, which traces every point
  // back along y = baseline. The straight closure must cover the same span.
  it.each(['straight', 'curved'] as const)(
    'matches the flat polyline closure for %s curves with gaps',
    (curve) => {
      const shifted = wave.map((p) => ({ x: p.x + 50, y: p.y }));
      const runs = [wave, [{ x: 40, y: 20 }], shifted];
      const top = [...wave, null, ...runs[1], null, ...shifted];
      const base = 100;
      const flatLine = top.map((p) => (p ? { x: p.x, y: base } : null));
      const fast = areaPath(top, base, curve).split('Z').slice(0, -1);
      const slow = areaPath(top, flatLine, curve).split('Z').slice(0, -1);
      expect(fast).toHaveLength(runs.length);
      expect(slow).toHaveLength(runs.length);
      const coords = (s: string) =>
        [...s.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
      runs.forEach((run, i) => {
        const head = linePath(run, curve);
        expect(fast[i].startsWith(head)).toBe(true);
        expect(slow[i].startsWith(head)).toBe(true);
        const fastTail = coords(fast[i].slice(head.length));
        const slowTail = coords(slow[i].slice(head.length));
        for (const [, y] of [...fastTail, ...slowTail]) expect(y).toBe(base);
        expect(fastTail[0]).toEqual([run[run.length - 1].x, base]);
        expect(fastTail.at(-1)).toEqual([run[0].x, base]);
        expect(slowTail[0]).toEqual(fastTail[0]);
        expect(slowTail.at(-1)).toEqual(fastTail.at(-1));
      });
    },
  );
});
