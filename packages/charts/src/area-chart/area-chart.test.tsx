import { fireEvent, render, runAxe, screen } from '../test-utils';
import { describe, expect, it } from 'vitest';
import type { ChartSeries } from '../core/types';
import { AreaChart } from './area-chart';

const traffic: ChartSeries = {
  id: 'traffic',
  label: 'Traffic',
  data: [
    { x: 0, y: 20 },
    { x: 1, y: 45 },
    { x: 2, y: 30 },
    { x: 3, y: 55 },
  ],
};

// Two series that share x values, with non-tick own-values at the hovered
// index so a tooltip assertion can't collide with an axis label.
const teamA: ChartSeries = {
  id: 'a',
  label: 'A',
  data: [
    { x: 0, y: 3 },
    { x: 1, y: 7 },
    { x: 2, y: 4 },
  ],
};

const teamB: ChartSeries = {
  id: 'b',
  label: 'B',
  data: [
    { x: 0, y: 5 },
    { x: 1, y: 13 },
    { x: 2, y: 6 },
  ],
};

function mockSvgRect(svg: Element) {
  svg.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 600, bottom: 280, width: 600, height: 280, x: 0, y: 0 }) as DOMRect;
}

// jsdom's PointerEvent drops clientX/clientY; a MouseEvent typed `pointermove`
// carries them through to React's onPointerMove.
function pointerMoveAt(svg: Element, clientX: number) {
  fireEvent(svg, new MouseEvent('pointermove', { clientX, clientY: 100, bubbles: true }));
}

describe('AreaChart', () => {
  it('renders a fill and a top-edge line per series', () => {
    const { container } = render(<AreaChart series={[traffic]} animate={false} />);
    // One area fill + one top-edge line.
    expect(container.querySelectorAll('path')).toHaveLength(2);
  });

  it('reveals each series fill and edge through one shared clip', () => {
    const { container } = render(<AreaChart series={[teamA, teamB]} />);
    const seriesGroups = container.querySelectorAll('svg g[clip-path]');

    expect(container.querySelectorAll('clipPath rect')).toHaveLength(2);
    expect(seriesGroups).toHaveLength(2);
    for (const group of seriesGroups) expect(group.querySelectorAll('path')).toHaveLength(2);
  });

  it('gradient fill (default) renders per-series linearGradient defs and url() fills', () => {
    const { container } = render(<AreaChart series={[teamA, teamB]} animate={false} />);
    const gradients = container.querySelectorAll('linearGradient');
    expect(gradients).toHaveLength(2);
    const fillPath = container.querySelector('path[fill^="url(#"]');
    expect(fillPath).not.toBeNull();
    const url = fillPath!.getAttribute('fill')!;
    const id = url.slice('url(#'.length, -1);
    expect(container.querySelector(`linearGradient[id="${id}"]`)).not.toBeNull();
  });

  it('solid and opaque fills render no gradient defs', () => {
    for (const fill of ['solid', 'opaque'] as const) {
      const { container, unmount } = render(
        <AreaChart series={[traffic]} fill={fill} animate={false} />,
      );
      expect(container.querySelector('linearGradient')).toBeNull();
      expect(container.querySelector('path[fill^="url("]')).toBeNull();
      unmount();
    }
  });

  it('stacked honors the fill prop (gradient defs render for stacks too)', () => {
    const { container } = render(
      <AreaChart series={[teamA, teamB]} stacked fill="gradient" animate={false} />,
    );
    expect(container.querySelectorAll('linearGradient')).toHaveLength(2);
    const { container: solid } = render(
      <AreaChart series={[teamA, teamB]} stacked fill="solid" animate={false} />,
    );
    expect(solid.querySelector('linearGradient')).toBeNull();
  });

  it('exposes an accessible role and label', () => {
    render(<AreaChart series={[traffic]} label="Daily traffic" />);
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Daily traffic');
  });

  it('shows the label as a visible title only when showLabel is set', () => {
    const { rerender } = render(<AreaChart series={[traffic]} label="Daily traffic" />);
    expect(screen.queryByText('Daily traffic')).not.toBeInTheDocument();
    rerender(<AreaChart series={[traffic]} label="Daily traffic" showLabel />);
    expect(screen.getByText('Daily traffic')).toBeInTheDocument();
  });

  it('splits the fill at null gaps', () => {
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
    const { container } = render(<AreaChart series={[gapped]} animate={false} />);
    const fill = container.querySelector('path')?.getAttribute('d') ?? '';
    // Two closed loops → two subpaths.
    expect(fill.match(/M/g)?.length).toBe(2);
  });

  it('anchors the domain at zero even when data stays above it', () => {
    const high: ChartSeries = {
      id: 'high',
      data: [
        { x: 1, y: 5 },
        { x: 2, y: 8 },
        { x: 3, y: 6 },
      ],
    };
    render(<AreaChart series={[high]} showLegend={false} />);
    // includeZero keeps a 0 tick on the y axis (x values start at 1).
    expect(screen.getAllByText('0').length).toBeGreaterThan(0);
  });

  it('renders a fill and line for every stacked series', () => {
    const { container } = render(<AreaChart series={[teamA, teamB]} stacked animate={false} />);
    // 2 series × (fill + line).
    expect(container.querySelectorAll('path')).toHaveLength(4);
  });

  it.each([0, 1])('creates a shared stacked gap when series %i contains null', (gapSeries) => {
    const gapped = [teamA, teamB].map((item, seriesIndex) => ({
      ...item,
      data: item.data.map((point, pointIndex) =>
        seriesIndex === gapSeries && pointIndex === 1 ? { ...point, y: null } : point,
      ),
    }));

    const { container } = render(
      <AreaChart series={gapped} stacked curve="straight" animate={false} />,
    );

    for (const path of container.querySelectorAll('path')) {
      expect(path.getAttribute('d')?.match(/M/g)).toHaveLength(2);
    }
  });

  it('shows each series own value (not the cumulative total) in a stacked tooltip', () => {
    render(<AreaChart series={[teamA, teamB]} stacked />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    pointerMoveAt(svg, 300);
    // Own values at the middle datum are 7 and 13; the stack total (20) must
    // not be what the rows report.
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('13')).toBeInTheDocument();
  });

  it('hides the tooltip on pointer leave', () => {
    render(<AreaChart series={[teamA, teamB]} stacked />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    pointerMoveAt(svg, 300);
    expect(screen.getByText('7')).toBeInTheDocument();
    fireEvent.pointerLeave(svg);
    expect(screen.queryByText('7')).toBeNull();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<AreaChart series={[teamA, teamB]} stacked label="A and B" />);
    expect(await runAxe(container)).toHaveNoViolations();
  });

  it('plots string x values as categories', () => {
    const months: ChartSeries = {
      id: 'revenue',
      label: 'Revenue',
      data: [
        { x: 'Sep', y: 171 },
        { x: 'Oct', y: 185 },
        { x: 'Nov', y: 192 },
      ],
    };
    const { container } = render(
      <AreaChart
        series={[months]}
        accessibleData={null}
        formatters={{ category: (value) => value.toUpperCase() }}
      />,
    );
    const ticks = Array.from(container.querySelectorAll('svg text')).map((t) => t.textContent);
    expect(ticks).toEqual(expect.arrayContaining(['SEP', 'OCT', 'NOV']));

    const svg = screen.getByRole('img');
    mockSvgRect(svg);
    pointerMoveAt(svg, 590);
    expect(screen.getByText('192')).toBeInTheDocument();
    expect(screen.getAllByText('NOV')).toHaveLength(2);
  });

  it('keeps the last x label inside the svg', () => {
    const months: ChartSeries = {
      id: 'revenue',
      data: [
        { x: 'Oct', y: 185 },
        { x: 'Nov', y: 192 },
      ],
    };
    const { container } = render(<AreaChart series={[months]} animate={false} />);
    const last = Array.from(container.querySelectorAll('svg text')).find(
      (t) => t.textContent === 'Nov',
    );
    expect(last).toHaveAttribute('text-anchor', 'end');
    expect(last).toHaveAttribute('x', '600');
  });

  it('sets the gradient stops from fillOpacity', () => {
    const stopOpacities = (container: Element) =>
      Array.from(container.querySelectorAll('stop')).map(
        (stop) => /--x-stopOpacity:\s*([\d.]+)/.exec(stop.getAttribute('style') ?? '')?.[1],
      );

    const { container, rerender } = render(
      <AreaChart series={[traffic]} fillOpacity={[0.3, 0.02]} animate={false} />,
    );
    expect(stopOpacities(container)).toEqual(['0.3', '0.02']);

    rerender(<AreaChart series={[traffic]} fillOpacity={0.5} animate={false} />);
    expect(stopOpacities(container)).toEqual(['0.5', undefined]);

    rerender(<AreaChart series={[traffic]} animate={false} />);
    expect(stopOpacities(container)).toEqual([undefined, undefined]);
  });

  it('sets the opaque fill from fillOpacity', () => {
    const { container } = render(
      <AreaChart series={[traffic]} fill="opaque" fillOpacity={0.3} animate={false} />,
    );
    const fill = container.querySelector('svg g[clip-path] path');
    expect(fill?.getAttribute('style')).toMatch(/--x-fillOpacity:\s*0\.3/);
  });
});
