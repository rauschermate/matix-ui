import { fireEvent, render, runAxe, screen } from '../test-utils';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ChartSeries } from '../core/types';
import { LineChart } from './line-chart';

const revenue: ChartSeries = {
  id: 'revenue',
  label: 'Revenue',
  data: [
    { x: 0, y: 10 },
    { x: 1, y: 25 },
    { x: 2, y: 18 },
    { x: 3, y: 32 },
    { x: 4, y: 27 },
  ],
};

const cost: ChartSeries = {
  id: 'cost',
  label: 'Cost',
  data: [
    { x: 0, y: 5 },
    { x: 1, y: 12 },
    { x: 2, y: 9 },
    { x: 3, y: 15 },
    { x: 4, y: 11 },
  ],
};

/** jsdom reports 0×0 boxes — give the svg the mocked measured geometry. */
function mockSvgRect(svg: Element) {
  svg.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 600, bottom: 280, width: 600, height: 280, x: 0, y: 0 }) as DOMRect;
}

// jsdom's PointerEvent drops clientX/clientY; a MouseEvent typed `pointermove`
// carries them through to React's onPointerMove.
function pointerMoveAt(svg: Element, clientX: number) {
  fireEvent(svg, new MouseEvent('pointermove', { clientX, clientY: 100, bubbles: true }));
}

describe('LineChart', () => {
  it('server-renders meaningful SVG when a width is provided', () => {
    const html = renderToString(
      <LineChart series={[revenue]} width={640} height={240} animate={false} />,
    );
    expect(html).toContain('role="img"');
    expect(html).toContain('viewBox="0 0 640 240"');
    expect(html).toContain('<path');
  });

  it('server-renders from initialWidth and reserves height without a width', () => {
    const hinted = renderToString(
      <LineChart series={[revenue]} initialWidth={480} animate={false} />,
    );
    expect(hinted).toContain('viewBox="0 0 480 280"');

    const { container } = render(<LineChart series={[revenue]} height={360} />);
    expect(container.firstElementChild?.getAttribute('style')).toContain('360');
  });

  it('uses a controlled width instead of the observed container width', () => {
    render(<LineChart series={[revenue]} width={420} />);
    expect(screen.getByRole('img')).toHaveAttribute('viewBox', '0 0 420 280');
  });

  it('renders one path per series', () => {
    const { container } = render(<LineChart series={[revenue, cost]} animate={false} />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(2);
    for (const path of paths) {
      const d = path.getAttribute('d') ?? '';
      expect(d.startsWith('M')).toBe(true);
    }
  });

  it('reveals each animated series through its own plot-sized clip', () => {
    const { container } = render(<LineChart series={[revenue, cost]} />);
    const clips = container.querySelectorAll('clipPath rect');
    const seriesGroups = container.querySelectorAll('svg g[clip-path]');

    expect(clips).toHaveLength(2);
    expect(seriesGroups).toHaveLength(2);
    expect(seriesGroups[0].querySelector('path')).not.toHaveAttribute('pathLength');
  });

  it('exposes an accessible role and label', () => {
    render(<LineChart series={[revenue]} label="Weekly revenue" />);
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('aria-label', 'Weekly revenue');
  });

  it('defaults the label to the joined series labels', () => {
    render(<LineChart series={[revenue, cost]} />);
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Revenue, Cost');
  });

  it('links a richer description and a generated low-cardinality data table', () => {
    render(
      <LineChart
        series={[revenue]}
        label="Weekly revenue"
        description="Revenue rose overall, with a dip in the middle of the week."
      />,
    );

    const svg = screen.getByRole('img', { name: 'Weekly revenue' });
    expect(svg).toHaveAttribute('aria-describedby');
    expect(
      screen.getByText('Revenue rose overall, with a dip in the middle of the week.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Data for Weekly revenue' })).toBeInTheDocument();
  });

  it('supports consumer-owned descriptions and accessible data overrides', () => {
    render(
      <>
        <p id="chart-summary">Revenue is ahead of plan.</p>
        <LineChart
          series={[revenue]}
          label="Weekly revenue"
          aria-describedby="chart-summary"
          accessibleData={<p>Minimum 10. Maximum 32.</p>}
        />
      </>,
    );

    const svg = screen.getByRole('img', { name: 'Weekly revenue' });
    expect(svg.getAttribute('aria-describedby')).toContain('chart-summary');
    expect(screen.getByText('Minimum 10. Maximum 32.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('does not generate a hidden table for large continuous series', () => {
    const dense: ChartSeries = {
      id: 'dense',
      data: Array.from({ length: 100 }, (_, i) => ({ x: i, y: i * 2 })),
    };
    render(<LineChart series={[dense]} label="Dense series" />);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows the label as a visible title only when showLabel is set', () => {
    const { rerender } = render(<LineChart series={[revenue]} label="Weekly revenue" />);
    expect(screen.queryByText('Weekly revenue')).not.toBeInTheDocument();
    rerender(<LineChart series={[revenue]} label="Weekly revenue" showLabel />);
    const title = screen.getByText('Weekly revenue');
    // Named by reference, not a duplicate aria-label — announced once.
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('aria-labelledby', title.id);
    expect(svg).not.toHaveAttribute('aria-label');
  });

  it('splits the path at null gaps', () => {
    const gapped: ChartSeries = {
      id: 'g',
      data: [
        { x: 0, y: 1 },
        { x: 1, y: 2 },
        { x: 2, y: null },
        { x: 3, y: 4 },
        { x: 4, y: 5 },
      ],
    };
    const { container } = render(<LineChart series={[gapped]} animate={false} />);
    const d = container.querySelector('path')?.getAttribute('d') ?? '';
    expect(d.match(/M/g)).toHaveLength(2);
  });

  it('removes all tick text when axes and grid are hidden', () => {
    const { container } = render(
      <LineChart
        series={[revenue]}
        showXAxis={false}
        showYAxis={false}
        showGrid={false}
        showLegend={false}
      />,
    );
    expect(container.querySelectorAll('text')).toHaveLength(0);
  });

  it('renders no legend for a single series', () => {
    render(<LineChart series={[revenue]} />);
    expect(screen.queryByText('Revenue')).toBeNull();
  });

  it('renders legend labels for multiple series', () => {
    render(<LineChart series={[revenue, cost]} showTooltip={false} />);
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('Cost')).toBeInTheDocument();
  });

  it('preserves explicit color slots when series reorder', () => {
    const stableRevenue = { ...revenue, colorIndex: 4 };
    const stableCost = { ...cost, colorIndex: 1 };
    const { container, rerender } = render(
      <LineChart series={[stableRevenue, stableCost]} animate={false} />,
    );

    const beforePaths = Array.from(container.querySelectorAll('svg g[clip-path] path')).map(
      (path) => path.getAttribute('class'),
    );
    const revenueSwatch = screen
      .getByText('Revenue')
      .closest('li')
      ?.querySelector('span')?.className;
    const costSwatch = screen.getByText('Cost').closest('li')?.querySelector('span')?.className;

    rerender(<LineChart series={[stableCost, stableRevenue]} animate={false} />);
    const afterPaths = Array.from(container.querySelectorAll('svg g[clip-path] path')).map((path) =>
      path.getAttribute('class'),
    );
    expect(afterPaths).toEqual([beforePaths[1], beforePaths[0]]);
    expect(screen.getByText('Revenue').closest('li')?.querySelector('span')?.className).toBe(
      revenueSwatch,
    );
    expect(screen.getByText('Cost').closest('li')?.querySelector('span')?.className).toBe(
      costSwatch,
    );
  });

  it('downsamples a huge series without blowing up the path', () => {
    const dense: ChartSeries = {
      id: 'dense',
      data: Array.from({ length: 10_000 }, (_, i) => ({ x: i, y: Math.sin(i / 50) * 100 })),
    };
    const { container } = render(<LineChart series={[dense]} animate={false} />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(1);
    const d = paths[0].getAttribute('d') ?? '';
    expect(d.length).toBeGreaterThan(0);
    // Raw 10k points would be > 150k chars; LTTB keeps it far smaller.
    expect(d.length).toBeLessThan(100_000);
  });

  it('honors a yDomain override in the tick labels', () => {
    render(<LineChart series={[revenue]} yDomain={[0, 1_000_000]} />);
    expect(screen.getByText('1M')).toBeInTheDocument();
  });

  it('clips data marks to the plot when a forced domain excludes values', () => {
    const { container } = render(
      <LineChart series={[revenue]} yDomain={[0, 15]} animate={false} />,
    );
    const clip = container.querySelector('clipPath rect');
    const marks = container.querySelector('g[clip-path]');
    expect(clip).not.toBeNull();
    expect(marks?.getAttribute('clip-path')).toMatch(/^url\(#.+\)$/);
  });

  it('uses shared formatters across axes, tooltips, legends, and accessible data', () => {
    render(
      <LineChart
        series={[revenue, cost]}
        animate={false}
        formatters={{
          value: (value, context) => `${context.location}:$${value}`,
          x: (value, context) => `${context.location}:x${Number(value)}`,
          category: (value, context) => `${context.location}:${value}`,
        }}
      />,
    );

    expect(screen.getAllByText(/^axis:\$/).length).toBeGreaterThan(0);
    expect(screen.getByText('legend:Revenue')).toBeInTheDocument();
    expect(screen.getByRole('table')).toHaveTextContent('accessibility:$10');

    const svg = screen.getByRole('img');
    mockSvgRect(svg);
    pointerMoveAt(svg, 300);
    expect(screen.getByRole('presentation')).toHaveTextContent('tooltip:$');
    expect(screen.getByRole('presentation')).toHaveTextContent('tooltip:x');
  });

  it('shows a tooltip on hover and hides it on leave', () => {
    render(<LineChart series={[revenue]} />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    pointerMoveAt(svg, 300);
    expect(screen.getByText('Revenue')).toBeInTheDocument();

    fireEvent.pointerLeave(svg);
    expect(screen.queryByText('Revenue')).toBeNull();
  });

  it('positions a titled chart tooltip in the SVG plot frame', () => {
    render(<LineChart series={[revenue]} label="Weekly revenue" showLabel />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);
    pointerMoveAt(svg, 300);

    const tooltip = screen.getByRole('presentation');
    expect(tooltip.parentElement?.querySelector('svg')).toBe(svg);
    expect(tooltip.parentElement).not.toBe(screen.getByText('Weekly revenue').parentElement);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<LineChart series={[revenue, cost]} label="Revenue vs cost" />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
