import '../test-utils';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within, runAxe } from '../test-utils';
import { RadarChart } from './radar-chart';
import type { RadarSeries } from './radar-chart';
import { estimateTextWidth } from '../internal/layout';

const WIDTH = 600;
const HEIGHT = 280;
const CX = WIDTH / 2; // 300
const CY = HEIGHT / 2; // 140

/** jsdom reports 0x0 boxes — give the svg the mocked measured geometry. */
function mockSvgRect(svg: Element) {
  svg.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      right: WIDTH,
      bottom: HEIGHT,
      width: WIDTH,
      height: HEIGHT,
      x: 0,
      y: 0,
    }) as DOMRect;
}

// jsdom's PointerEvent drops clientX/clientY; a MouseEvent typed `pointermove`
// carries them through to React's onPointerMove.
function pointerMoveAt(svg: Element, clientX: number, clientY: number) {
  fireEvent(svg, new MouseEvent('pointermove', { clientX, clientY, bubbles: true }));
}

const categories = ['Speed', 'Power', 'Range', 'Agility', 'Safety'];
const seriesTwo: RadarSeries[] = [
  { id: 'a', label: 'Model A', data: [80, 60, 90, 70, 50] },
  { id: 'b', label: 'Model B', data: [60, 90, 50, 80, 70] },
];

/** `points` of a polygon parsed to [x, y] vertex pairs. */
function vertices(polygon: Element): Array<[number, number]> {
  const points = polygon.getAttribute('points') ?? '';
  return points
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return [x, y] as [number, number];
    });
}

function seriesPolygons(container: Element): NodeListOf<SVGPolygonElement> {
  // With showGrid off, the only polygons are the series webs.
  return container.querySelectorAll('polygon');
}

describe('RadarChart — marks', () => {
  it('renders one polygon per series, each with n vertices', () => {
    const { container } = render(
      <RadarChart categories={categories} series={seriesTwo} showGrid={false} />,
    );
    const polygons = seriesPolygons(container);
    expect(polygons).toHaveLength(2);
    for (const polygon of polygons) {
      expect(vertices(polygon)).toHaveLength(categories.length);
    }
  });

  it('returns empty marks for fewer than 3 categories', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(<RadarChart categories={['One', 'Two']} series={seriesTwo} />);
    expect(container.querySelectorAll('polygon')).toHaveLength(0);
    expect(container.querySelectorAll('svg line')).toHaveLength(0);
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('values for 2 categories'));
    warning.mockRestore();
  });

  it('collapses null and negative values to the center', () => {
    const series: RadarSeries[] = [{ id: 's', data: [null, -20, 50, 40, 30] }];
    const { container } = render(
      <RadarChart categories={categories} series={series} showGrid={false} animate={false} />,
    );
    const [x0, y0] = vertices(seriesPolygons(container)[0])[0]; // null spoke
    const [x1, y1] = vertices(seriesPolygons(container)[0])[1]; // negative spoke
    expect(x0).toBeCloseTo(CX, 1);
    expect(y0).toBeCloseTo(CY, 1);
    expect(x1).toBeCloseTo(CX, 1);
    expect(y1).toBeCloseTo(CY, 1);
  });

  it('clamps values above max onto the outer ring', () => {
    const series: RadarSeries[] = [{ id: 's', data: [999, 0, 0, 0, 0] }];
    const { container } = render(
      <RadarChart
        categories={categories}
        series={series}
        max={100}
        showGrid={false}
        animate={false}
      />,
    );
    const [x, y] = vertices(seriesPolygons(container)[0])[0];
    // radius = min(600,280)/2 - 24 = 116; category 0 sits straight up.
    const distance = Math.hypot(x - CX, y - CY);
    expect(distance).toBeCloseTo(116, 0);
  });
});

describe('RadarChart — grid & labels', () => {
  it('renders `levels` ring polygons plus n spokes when showGrid', () => {
    const { container } = render(
      <RadarChart
        categories={categories}
        series={seriesTwo}
        levels={3}
        showCategoryLabels={false}
      />,
    );
    // 3 rings + 2 series webs.
    expect(container.querySelectorAll('polygon')).toHaveLength(3 + 2);
    expect(container.querySelectorAll('svg line')).toHaveLength(categories.length);
  });

  it('renders no grid when showGrid is false', () => {
    const { container } = render(
      <RadarChart categories={categories} series={seriesTwo} showGrid={false} />,
    );
    expect(container.querySelectorAll('svg line')).toHaveLength(0);
    // Only the 2 series webs remain.
    expect(container.querySelectorAll('polygon')).toHaveLength(2);
  });

  it('shows category labels by default and hides them on demand', () => {
    const { rerender } = render(<RadarChart categories={categories} series={seriesTwo} />);
    for (const category of categories) {
      expect(screen.getByText(category)).toBeInTheDocument();
    }
    rerender(<RadarChart categories={categories} series={seriesTwo} showCategoryLabels={false} />);
    expect(screen.queryByText('Speed')).not.toBeInTheDocument();
  });

  it.each([240, 300, 320])('keeps estimated category label boxes inside %ipx', (width) => {
    const mobileCategories = ['Speed', 'Reliability', 'Comfort', 'Safety', 'Efficiency', 'Style'];
    const mobileSeries: RadarSeries[] = [{ id: 'mobile', data: [80, 70, 60, 90, 75, 65] }];
    const { container } = render(
      <RadarChart
        categories={mobileCategories}
        series={mobileSeries}
        width={width}
        animate={false}
      />,
    );

    const labels = container.querySelectorAll('svg text');
    expect(labels).toHaveLength(mobileCategories.length);
    labels.forEach((label, index) => {
      const x = Number(label.getAttribute('x'));
      const estimatedWidth = estimateTextWidth(mobileCategories[index]);
      const anchor = label.getAttribute('text-anchor');
      const left =
        anchor === 'end' ? x - estimatedWidth : anchor === 'middle' ? x - estimatedWidth / 2 : x;
      const right =
        anchor === 'start' ? x + estimatedWidth : anchor === 'middle' ? x + estimatedWidth / 2 : x;
      expect(left).toBeGreaterThanOrEqual(1);
      expect(right).toBeLessThanOrEqual(width - 1);
    });
  });
});

describe('RadarChart — hover', () => {
  it('shows a tooltip with the category title and one row per series', () => {
    render(<RadarChart categories={categories} series={seriesTwo} />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    // Straight up from center → category 0 ('Speed').
    pointerMoveAt(svg, CX, 20);

    const tooltip = screen.getByRole('presentation');
    expect(within(tooltip).getByText('Speed')).toBeInTheDocument();
    expect(within(tooltip).getByText('Model A')).toBeInTheDocument();
    expect(within(tooltip).getByText('Model B')).toBeInTheDocument();
    expect(within(tooltip).getByText('80')).toBeInTheDocument();
    expect(within(tooltip).getByText('60')).toBeInTheDocument();
  });

  it('hides the tooltip on pointer leave', () => {
    render(<RadarChart categories={categories} series={seriesTwo} />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    pointerMoveAt(svg, CX, 20);
    expect(screen.getByRole('presentation')).toBeInTheDocument();

    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });
});

describe('RadarChart — accessibility', () => {
  it('exposes an img role with an accessible name', () => {
    render(<RadarChart categories={categories} series={seriesTwo} label="Model comparison" />);
    expect(screen.getByRole('img', { name: 'Model comparison' })).toBeInTheDocument();
  });

  it('names the svg by the visible title only when showLabel is set', () => {
    const { rerender } = render(
      <RadarChart categories={categories} series={seriesTwo} label="Model comparison" />,
    );
    expect(screen.queryByText('Model comparison')).not.toBeInTheDocument();
    rerender(
      <RadarChart categories={categories} series={seriesTwo} label="Model comparison" showLabel />,
    );
    expect(screen.getByText('Model comparison')).toBeInTheDocument();
  });

  it('defaults the accessible name to the joined series labels', () => {
    render(<RadarChart categories={categories} series={seriesTwo} />);
    expect(screen.getByRole('img', { name: 'Model A, Model B' })).toBeInTheDocument();
  });

  it('shows the legend for two or more series', () => {
    render(<RadarChart categories={categories} series={seriesTwo} />);
    expect(screen.getByText('Model A')).toBeInTheDocument();
    expect(screen.getByText('Model B')).toBeInTheDocument();
  });

  it('hides the legend for a single series', () => {
    render(<RadarChart categories={categories} series={[seriesTwo[0]]} />);
    // Category labels never include the series label, so its only source is
    // the legend — absent for a lone series.
    expect(screen.queryByText('Model A')).not.toBeInTheDocument();
  });

  it('passes an axe accessibility audit', async () => {
    const { container } = render(<RadarChart categories={categories} series={seriesTwo} />);
    const results = await runAxe(container);
    expect(results).toHaveNoViolations();
  });
});
