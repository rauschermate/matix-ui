import { renderHook } from '@testing-library/react';
import { describe, test } from 'vitest';
import type { ChartSeries } from '../core/types';
import { useCartesian } from './use-cartesian';
import type { CartesianOptions } from './use-cartesian';

const POINT_COUNT = 100_000;

const series: ChartSeries[] = [
  {
    id: 'signal',
    data: Array.from({ length: POINT_COUNT }, (_, i) => ({
      x: i,
      y: Math.sin(i / 97) * 38 + Math.cos(i / 331) * 12 + (i % 997 === 0 ? 45 : 0),
    })),
  },
];

const base: CartesianOptions = {
  series,
  width: 1_200,
  height: 320,
  showXAxis: true,
  showYAxis: true,
};

describe('useCartesian', () => {
  test('benchmarks', async ({ bench }) => {
    const { rerender } = renderHook((options: CartesianOptions) => useCartesian(options), {
      initialProps: base,
    });
    let width = base.width;
    await bench('re-lays out a 100k-point series on a width change', () => {
      width = width === 1_200 ? 1_201 : 1_200;
      rerender({ ...base, width });
    }).run();
  });
});
