import { describe, expect, it } from 'vitest';
import {
  bisectNearest,
  categoryXs,
  downsampleIndices,
  downsampleSharedIndices,
  hasDateX,
  seriesExtent,
  toColumnar,
} from './data';

describe('toColumnar', () => {
  it('converts points and normalizes Dates to epoch ms', () => {
    const date = new Date('2026-01-01');
    const { xs, ys } = toColumnar([
      { x: 1, y: 10 },
      { x: date, y: null },
    ]);
    expect(xs).toEqual([1, date.getTime()]);
    expect(ys).toEqual([10, null]);
  });

  it('normalizes non-finite y values to gaps', () => {
    expect(
      toColumnar([
        { x: 0, y: Number.NaN },
        { x: 1, y: Number.POSITIVE_INFINITY },
      ]).ys,
    ).toEqual([null, null]);
  });
});

describe('hasDateX', () => {
  it('detects Date x values', () => {
    expect(hasDateX([{ id: 'a', data: [{ x: new Date(), y: 1 }] }])).toBe(true);
    expect(hasDateX([{ id: 'a', data: [{ x: 1, y: 1 }] }])).toBe(false);
    expect(hasDateX([{ id: 'a', data: [{ x: 'Jan', y: 1 }] }])).toBe(false);
    expect(hasDateX([{ id: 'a', data: [] }])).toBe(false);
  });
});

describe('category x values', () => {
  it('collects string x values in order of first use across series', () => {
    expect(
      categoryXs([
        {
          id: 'a',
          data: [
            { x: 'Jan', y: 1 },
            { x: 'Feb', y: 2 },
          ],
        },
        {
          id: 'b',
          data: [
            { x: 'Jan', y: 3 },
            { x: 'Mar', y: 4 },
          ],
        },
      ]),
    ).toEqual(['Jan', 'Feb', 'Mar']);
  });

  it('returns null for numeric and Date x values', () => {
    expect(categoryXs([{ id: 'a', data: [{ x: 1, y: 1 }] }])).toBeNull();
    expect(categoryXs([{ id: 'a', data: [{ x: new Date(0), y: 1 }] }])).toBeNull();
  });

  it('maps string x values to their category position', () => {
    const categories = new Map([
      ['Jan', 0],
      ['Feb', 1],
      ['Mar', 2],
    ]);
    const data = [
      { x: 'Jan', y: 1 },
      { x: 'Mar', y: 3 },
    ];
    expect(toColumnar(data, categories).xs).toEqual([0, 2]);
    expect(toColumnar(data).xs).toEqual([0, 1]);
  });
});

describe('seriesExtent', () => {
  it('spans all series, ignoring null ys', () => {
    const columns = [
      { xs: [0, 1, 2], ys: [5, null, -3] },
      { xs: [3, 4], ys: [10, 2] },
    ];
    expect(seriesExtent(columns, 'x')).toEqual([0, 4]);
    expect(seriesExtent(columns, 'y')).toEqual([-3, 10]);
  });

  it('falls back to [0, 1] with no finite data', () => {
    expect(seriesExtent([], 'y')).toEqual([0, 1]);
    expect(seriesExtent([{ xs: [1], ys: [null] }], 'y')).toEqual([0, 1]);
  });

  it('widens zero-span extents', () => {
    expect(seriesExtent([{ xs: [5], ys: [7] }], 'x')).toEqual([4.5, 5.5]);
    // y extents anchor at zero instead — bars/areas measure from zero.
    expect(seriesExtent([{ xs: [5], ys: [7] }], 'y')).toEqual([0, 7]);
    expect(seriesExtent([{ xs: [5, 6], ys: [0, 0] }], 'y')).toEqual([-0.5, 0.5]);
  });

  it('keeps constant negative y domains ascending', () => {
    expect(seriesExtent([{ xs: [0, 1, 2], ys: [-5, -5, -5] }], 'y')).toEqual([-5, 0]);
  });

  it('ignores non-finite values', () => {
    expect(seriesExtent([{ xs: [0, 1], ys: [Infinity, 3] }], 'y')).toEqual([0, 3]);
  });
});

describe('downsampleIndices', () => {
  const rising = (n: number) => {
    const xs = Array.from({ length: n }, (_, i) => i);
    const ys: (number | null)[] = Array.from({ length: n }, (_, i) => Math.sin(i / 50));
    return { xs, ys };
  };

  it('is identity when under budget', () => {
    const { xs, ys } = rising(100);
    expect(downsampleIndices(xs, ys, 200)).toHaveLength(100);
  });

  it('downsamples to roughly the budget', () => {
    const { xs, ys } = rising(50_000);
    const kept = downsampleIndices(xs, ys, 1_000);
    expect(kept.length).toBeGreaterThan(900);
    expect(kept.length).toBeLessThan(1_100);
  });

  it('preserves null gap markers and run endpoints', () => {
    const { xs, ys } = rising(10_000);
    ys[5_000] = null;
    const kept = downsampleIndices(xs, ys, 500);
    expect(kept).toContain(5_000); // the gap survives
    expect(kept).toContain(4_999); // run end before the gap
    expect(kept).toContain(5_001); // run start after the gap
    expect(kept[0]).toBe(0);
    expect(kept[kept.length - 1]).toBe(9_999);
  });

  it('returns sorted unique indices', () => {
    const { xs, ys } = rising(20_000);
    ys[100] = null;
    ys[15_000] = null;
    const kept = downsampleIndices(xs, ys, 300);
    for (let i = 1; i < kept.length; i++) {
      expect(kept[i]).toBeGreaterThan(kept[i - 1]);
    }
  });

  it('honors the budget on gappy series (starved runs keep endpoints, not everything)', () => {
    // 100 runs of 99 points — each run's proportional budget clamps to 2,
    // which previously made lttbIndices keep every point in the run.
    const { xs, ys } = rising(9_999);
    for (let i = 99; i < 9_999; i += 100) ys[i] = null;
    const kept = downsampleIndices(xs, ys, 200);
    expect(kept.length).toBeLessThanOrEqual(400); // 2/run + gap markers, not 9 999
  });

  it('caps pathological gap-heavy series at the budget', () => {
    // Alternating value/null: more runs than the budget can afford.
    const n = 10_000;
    const xs = Array.from({ length: n }, (_, i) => i);
    const ys: (number | null)[] = Array.from({ length: n }, (_, i) => (i % 2 ? null : i));
    const kept = downsampleIndices(xs, ys, 500);
    expect(kept.length).toBeLessThanOrEqual(500);
    expect(kept[0]).toBe(0);
    expect(kept[kept.length - 1]).toBe(n - 1);
  });

  it('collapses consecutive nulls to a single gap marker', () => {
    const { xs, ys } = rising(10_000);
    for (let i = 5_000; i < 5_050; i++) ys[i] = null;
    const kept = downsampleIndices(xs, ys, 500);
    const nullsKept = kept.filter((i) => ys[i] === null);
    expect(nullsKept).toHaveLength(1); // one marker breaks the path just as well
  });
});

describe('downsampleSharedIndices', () => {
  it('keeps extrema that exist only in a secondary series', () => {
    const length = 10_000;
    const xs = Array.from({ length }, (_, i) => i);
    const primary = Array.from({ length }, (_, i) => Math.sin(i / 100));
    const secondary = Array.from({ length }, () => 0);
    secondary[3_333] = 1_000;
    secondary[6_666] = -1_000;

    const kept = downsampleSharedIndices(
      [
        { xs, ys: primary },
        { xs, ys: secondary },
      ],
      100,
    );

    expect(kept.length).toBeLessThanOrEqual(100);
    expect(kept).toContain(3_333);
    expect(kept).toContain(6_666);
    for (let i = 1; i < kept.length; i++) {
      expect(kept[i]).toBeGreaterThan(kept[i - 1]);
    }
  });
});

describe('bisectNearest', () => {
  it('finds the nearest index', () => {
    const xs = [0, 10, 20, 30];
    expect(bisectNearest(xs, -5)).toBe(0);
    expect(bisectNearest(xs, 4)).toBe(0);
    expect(bisectNearest(xs, 6)).toBe(1);
    expect(bisectNearest(xs, 15)).toBe(0 + 1); // ties round down
    expect(bisectNearest(xs, 16)).toBe(2);
    expect(bisectNearest(xs, 99)).toBe(3);
  });

  it('handles empty and single-element arrays', () => {
    expect(bisectNearest([], 5)).toBe(-1);
    expect(bisectNearest([7], 100)).toBe(0);
  });
});
