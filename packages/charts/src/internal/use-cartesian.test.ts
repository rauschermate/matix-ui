import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toColumnar } from '../core/data';
import type { ChartSeries } from '../core/types';
import { useCartesian } from './use-cartesian';
import type { CartesianOptions, CartesianState } from './use-cartesian';
import { validateCartesianData } from './validation';

vi.mock('../core/data', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/data')>();
  return { ...actual, toColumnar: vi.fn(actual.toColumnar) };
});
vi.mock('./validation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./validation')>();
  return { ...actual, validateCartesianData: vi.fn(actual.validateCartesianData) };
});

const series: ChartSeries[] = [
  {
    id: 'a',
    data: Array.from({ length: 2_000 }, (_, i) => ({ x: i, y: Math.sin(i / 40) * 20 + 5 })),
  },
  {
    id: 'b',
    data: Array.from({ length: 2_000 }, (_, i) => ({ x: i, y: Math.cos(i / 55) * 12 })),
  },
];

const base: CartesianOptions = {
  series,
  width: 600,
  height: 300,
  showXAxis: true,
  showYAxis: true,
  includeZero: true,
};

function render(options: CartesianOptions) {
  return renderHook((props: CartesianOptions) => useCartesian(props), { initialProps: options });
}

/** Functions compare by reference, so the scales and snap are probed instead. */
function snapshot(state: CartesianState) {
  const probes = [0, 48, 250, 599];
  const { xScale, yScale, snap, ...rest } = state;
  return {
    ...rest,
    xScale: [xScale.domain, xScale.range, probes.map(xScale.invert)],
    yScale: [yScale.domain, yScale.range, probes.map(yScale)],
    snap: probes.map(snap),
  };
}

beforeEach(() => {
  vi.mocked(toColumnar).mockClear();
  vi.mocked(validateCartesianData).mockClear();
});

describe('useCartesian', () => {
  it('does not validate or convert the data again when only the size changes', () => {
    const { rerender } = render(base);
    expect(validateCartesianData).toHaveBeenCalledTimes(1);
    expect(toColumnar).toHaveBeenCalledTimes(2);

    rerender({ ...base, width: 900 });
    rerender({ ...base, width: 900, height: 420, yDomain: [-40, 40] });
    expect(validateCartesianData).toHaveBeenCalledTimes(1);
    expect(toColumnar).toHaveBeenCalledTimes(2);

    rerender({ ...base, series: [...series] });
    expect(validateCartesianData).toHaveBeenCalledTimes(2);
    expect(toColumnar).toHaveBeenCalledTimes(4);
  });

  it('returns the same state after a resize as on a fresh mount', () => {
    const resized = render(base);
    resized.rerender({ ...base, width: 1_100, height: 360 });
    const fresh = render({ ...base, width: 1_100, height: 360 });

    expect(snapshot(resized.result.current)).toEqual(snapshot(fresh.result.current));
  });

  it('keeps the state identity when no option changes', () => {
    const { result, rerender } = render(base);
    const first = result.current;
    rerender({ ...base });
    expect(result.current).toBe(first);
  });
});
