import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '../test-utils';
import type { ChartSeries } from '../core/types';
import { LineChart } from '../line-chart/line-chart';
import { seriesAccessibleData } from './accessibility';

vi.mock('./accessibility', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./accessibility')>();
  return { ...actual, seriesAccessibleData: vi.fn(actual.seriesAccessibleData) };
});

const generator = vi.mocked(seriesAccessibleData);

const revenue: ChartSeries = {
  id: 'revenue',
  label: 'Revenue',
  data: [
    { x: 0, y: 10 },
    { x: 1, y: 25 },
  ],
};

describe('useChartAccessibility generated data', () => {
  beforeEach(() => {
    generator.mockClear();
  });

  it('does not build the table when the caller supplies accessibleData', () => {
    for (const accessibleData of [<p key="summary">Summary</p>, null, false]) {
      const { container, unmount } = render(
        <LineChart series={[revenue]} width={400} accessibleData={accessibleData} />,
      );
      expect(container.querySelector('table')).toBeNull();
      unmount();
    }
    expect(generator).not.toHaveBeenCalled();
  });

  it('does not build the table again on a width change', () => {
    const series = [revenue];
    const { container, rerender } = render(<LineChart series={series} width={400} />);
    rerender(<LineChart series={series} width={520} />);
    rerender(<LineChart series={series} width={520} />);

    expect(generator).toHaveBeenCalledTimes(1);
    expect(container.querySelector('caption')?.textContent).toBe('Data for Revenue');
  });

  it('builds the table again when the data or the label changes', () => {
    const { container, rerender } = render(<LineChart series={[revenue]} width={400} />);
    const updated = { ...revenue, data: [...revenue.data, { x: 2, y: 40 }] };
    rerender(<LineChart series={[updated]} width={400} />);

    expect(generator).toHaveBeenCalledTimes(2);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(3);

    rerender(<LineChart series={[updated]} width={400} label="Sales" />);
    expect(generator).toHaveBeenCalledTimes(3);
    expect(container.querySelector('caption')?.textContent).toBe('Data for Sales');
  });
});
