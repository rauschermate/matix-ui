import '../test-utils';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within, runAxe } from '../test-utils';
import { BarChart } from './bar-chart';
import type { BarSeries } from './bar-chart';

/** jsdom reports 0x0 boxes — give the svg the mocked measured geometry. */
function mockSvgRect(svg: Element) {
  svg.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 600, bottom: 280, width: 600, height: 280, x: 0, y: 0 }) as DOMRect;
}

// jsdom's PointerEvent drops clientX/clientY; a MouseEvent typed `pointermove`
// carries them through to React's onPointerMove.
function pointerMoveAt(svg: Element, clientX: number) {
  fireEvent(svg, new MouseEvent('pointermove', { clientX, clientY: 100, bubbles: true }));
}

/** Same as pointerMoveAt, but snapping on the vertical axis (horizontal orientation). */
function pointerMoveAtY(svg: Element, clientY: number) {
  fireEvent(svg, new MouseEvent('pointermove', { clientX: 100, clientY, bubbles: true }));
}

const categories = ['Jan', 'Feb', 'Mar'];
const seriesTwo: BarSeries[] = [
  { id: 'a', label: 'Alpha', data: [10, 20, null] },
  { id: 'b', label: 'Beta', data: [5, -8, 12] },
];
// Distinctive, non-"nice" values so they can never collide with a rounded
// y-axis tick label while a tooltip is open.
const seriesHover: BarSeries[] = [
  { id: 'a', label: 'Alpha', data: [17, 33, null] },
  { id: 'b', label: 'Beta', data: [9, -21, 44] },
];

function markPaths(container: Element): NodeListOf<SVGPathElement> {
  return container.querySelectorAll('svg g[aria-hidden="true"] path');
}

/** Sorted y-coordinates parsed out of a bar's `d` attribute. */
function yCoords(d: string): number[] {
  const nums = (d.match(/-?\d+\.?\d*/g) ?? []).map(Number);
  const ys: number[] = [];
  for (let i = 1; i < nums.length; i += 2) ys.push(nums[i]);
  return ys;
}

/** X-coordinates parsed out of a bar's `d` attribute. */
function xCoords(d: string): number[] {
  const nums = (d.match(/-?\d+\.?\d*/g) ?? []).map(Number);
  const xs: number[] = [];
  for (let i = 0; i < nums.length; i += 2) xs.push(nums[i]);
  return xs;
}

describe('BarChart — grouped', () => {
  it('renders one bar per non-null, non-zero (category, series) pair', () => {
    const { container } = render(<BarChart categories={categories} series={seriesTwo} />);
    // 3 categories x 2 series, minus the one null datum = 5.
    expect(markPaths(container)).toHaveLength(5);
  });

  it('clamps bars to the plot when yDomain excludes zero', () => {
    const { container } = render(
      <BarChart
        categories={['a', 'b']}
        series={[{ id: 's', data: [60, 80] }]}
        yDomain={[50, 100]}
        animate={false}
      />,
    );
    const paths = markPaths(container);
    expect(paths.length).toBe(2);
    for (const path of paths) {
      for (const y of yCoords(path.getAttribute('d') ?? '')) {
        // Zero baseline sits ~250px below the plot; every drawn coordinate
        // must stay inside the plot rect instead of crossing the x axis.
        expect(y).toBeLessThanOrEqual(255);
        expect(y).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('gradient fill renders per-series diagonal defs and url() fills', () => {
    const { container } = render(
      <BarChart categories={categories} series={seriesTwo} fill="gradient" animate={false} />,
    );
    const gradients = container.querySelectorAll('linearGradient');
    expect(gradients).toHaveLength(2);
    for (const g of gradients) {
      expect(g.getAttribute('x2')).toBe('1');
      expect(g.getAttribute('y2')).toBe('1');
    }
    const bar = container.querySelector('g[aria-hidden="true"] path[fill^="url(#"]');
    expect(bar).not.toBeNull();
    const id = bar!.getAttribute('fill')!.slice('url(#'.length, -1);
    expect(container.querySelector(`linearGradient[id="${id}"]`)).not.toBeNull();
  });

  it('creates gradient definitions for explicit non-sequential color slots', () => {
    const colored = seriesTwo.map((item, index) => ({
      ...item,
      colorIndex: index === 0 ? 7 : 3,
    }));
    const { container } = render(
      <BarChart categories={categories} series={colored} fill="gradient" animate={false} />,
    );
    const ids = Array.from(container.querySelectorAll('linearGradient')).map((gradient) =>
      gradient.id.split('-').at(-1),
    );
    expect(ids).toEqual(expect.arrayContaining(['s7', 's3']));
    for (const bar of markPaths(container)) {
      const id = bar.getAttribute('fill')?.slice('url(#'.length, -1);
      expect(container.querySelector(`linearGradient[id="${id}"]`)).not.toBeNull();
    }
  });

  it('solid and light fills render no gradient defs', () => {
    for (const fill of ['solid', 'light'] as const) {
      const { container, unmount } = render(
        <BarChart categories={categories} series={seriesTwo} fill={fill} animate={false} />,
      );
      expect(container.querySelector('linearGradient')).toBeNull();
      expect(container.querySelector('path[fill^="url("]')).toBeNull();
      unmount();
    }
  });

  it('renders no bar for a null datum', () => {
    const { container } = render(
      <BarChart categories={['Only']} series={[{ id: 'a', data: [null] }]} />,
    );
    expect(markPaths(container)).toHaveLength(0);
  });

  it('places negative bars below the zero line', () => {
    const { container } = render(
      <BarChart
        categories={['X']}
        series={[
          { id: 'pos', data: [10] },
          { id: 'neg', data: [-10] },
        ]}
      />,
    );
    const [positive, negative] = markPaths(container);
    const positiveBottom = Math.max(...yCoords(positive.getAttribute('d')!));
    const negativeBottom = Math.max(...yCoords(negative.getAttribute('d')!));
    // The positive bar's lowest point sits on the zero baseline; the
    // negative bar extends further down (larger y = lower on screen).
    expect(negativeBottom).toBeGreaterThan(positiveBottom);
  });

  it('shows category names as x tick labels', () => {
    render(<BarChart categories={categories} series={seriesTwo} />);
    for (const category of categories) {
      expect(screen.getByText(category)).toBeInTheDocument();
    }
  });

  it('thins and truncates dense categorical ticks without estimated overlap', () => {
    const denseCategories = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    const { container } = render(
      <BarChart
        categories={denseCategories}
        series={[{ id: 'sales', data: denseCategories.map((_, index) => index + 1) }]}
        width={240}
        animate={false}
      />,
    );

    const ticks = Array.from(
      container.querySelectorAll<SVGTextElement>('svg text[text-anchor="middle"]'),
    );
    expect(ticks.length).toBeGreaterThan(1);
    expect(ticks.length).toBeLessThan(denseCategories.length);
    for (let index = 1; index < ticks.length; index++) {
      const previous = ticks[index - 1];
      const current = ticks[index];
      const previousRight =
        Number(previous.getAttribute('x')) + (previous.textContent?.length ?? 0) * 3.3;
      const currentLeft =
        Number(current.getAttribute('x')) - (current.textContent?.length ?? 0) * 3.3;
      expect(previousRight).toBeLessThanOrEqual(currentLeft);
    }
  });

  it('formats categorical axes, legends, tooltips, and values consistently', () => {
    render(
      <BarChart
        categories={categories}
        series={seriesHover}
        formatters={{
          category: (value, context) => `${context.location}:${value}`,
          value: (value, context) => `${context.location}:${value} units`,
        }}
      />,
    );

    expect(screen.getByText('axis:Jan')).toBeInTheDocument();
    expect(screen.getByText('legend:Alpha')).toBeInTheDocument();

    const svg = screen.getByRole('img');
    mockSvgRect(svg);
    pointerMoveAt(svg, 100);
    const tooltip = screen.getByRole('presentation');
    expect(tooltip).toHaveTextContent('tooltip:Jan');
    expect(tooltip).toHaveTextContent('tooltip:17 units');
  });

  it('shows the label as a visible title only when showLabel is set', () => {
    const { rerender } = render(
      <BarChart categories={categories} series={seriesTwo} label="Visits by device" />,
    );
    expect(screen.queryByText('Visits by device')).not.toBeInTheDocument();
    rerender(
      <BarChart categories={categories} series={seriesTwo} label="Visits by device" showLabel />,
    );
    expect(screen.getByText('Visits by device')).toBeInTheDocument();
  });

  it('hides the legend for a single series', () => {
    render(<BarChart categories={categories} series={[seriesTwo[0]]} />);
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
  });

  it('shows the legend for two or more series', () => {
    render(<BarChart categories={categories} series={seriesTwo} />);
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });

  it('changes y tick labels when yDomain is overridden', () => {
    const { unmount } = render(<BarChart categories={categories} series={seriesTwo} />);
    const defaultLabels = Array.from(document.querySelectorAll('svg text')).map(
      (n) => n.textContent,
    );
    unmount();

    render(<BarChart categories={categories} series={seriesTwo} yDomain={[0, 100_000]} />);
    const overriddenLabels = Array.from(document.querySelectorAll('svg text')).map(
      (n) => n.textContent,
    );
    expect(overriddenLabels).not.toEqual(defaultLabels);
    expect(overriddenLabels.some((label) => /100\s?[Kk]/.test(label ?? ''))).toBe(true);
  });
});

describe('BarChart — stacked', () => {
  it('renders one segment per non-null, non-zero (category, series) pair', () => {
    const { container } = render(
      <BarChart
        categories={['A', 'B']}
        series={[
          { id: 'a', data: [10, 20] },
          { id: 'b', data: [5, -8] },
        ]}
        stacked
      />,
    );
    expect(markPaths(container)).toHaveLength(4);
  });
});

describe('BarChart — hover', () => {
  it('shows a tooltip with the category title and series rows on pointer move', () => {
    render(<BarChart categories={categories} series={seriesHover} />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    pointerMoveAt(svg, 0);

    const tooltip = screen.getByRole('presentation');
    expect(within(tooltip).getByText('Jan')).toBeInTheDocument();
    expect(within(tooltip).getByText('17')).toBeInTheDocument();
    expect(within(tooltip).getByText('9')).toBeInTheDocument();
  });

  it('hides the tooltip on pointer leave', () => {
    render(<BarChart categories={categories} series={seriesHover} />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    pointerMoveAt(svg, 0);
    expect(screen.getByRole('presentation')).toBeInTheDocument();

    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });

  it('snaps to the category under a non-zero pointer position', () => {
    render(<BarChart categories={categories} series={seriesHover} />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    // MEASURED_WIDTH is 600; this x lands within the third ('Mar') band.
    pointerMoveAt(svg, 500);

    const tooltip = screen.getByRole('presentation');
    expect(within(tooltip).getByText('Mar')).toBeInTheDocument();
    expect(within(tooltip).getByText('44')).toBeInTheDocument();
  });
});

describe('BarChart — horizontal orientation', () => {
  it('renders one bar per non-null, non-zero (category, series) pair', () => {
    const { container } = render(
      <BarChart categories={categories} series={seriesTwo} orientation="horizontal" />,
    );
    expect(markPaths(container)).toHaveLength(5);
  });

  it('places negative bars left of the zero line', () => {
    const { container } = render(
      <BarChart
        categories={['X']}
        series={[
          { id: 'pos', data: [10] },
          { id: 'neg', data: [-10] },
        ]}
        orientation="horizontal"
      />,
    );
    const [positive, negative] = markPaths(container);
    const positiveLeft = Math.min(...xCoords(positive.getAttribute('d')!));
    const negativeLeft = Math.min(...xCoords(negative.getAttribute('d')!));
    // The positive bar's leftmost point sits on the zero baseline; the
    // negative bar extends further left (smaller x = further left).
    expect(negativeLeft).toBeLessThan(positiveLeft);
  });

  it('clamps bars to the plot when yDomain excludes zero', () => {
    const { container } = render(
      <BarChart
        categories={['a', 'b']}
        series={[{ id: 's', data: [60, 80] }]}
        yDomain={[50, 100]}
        orientation="horizontal"
        animate={false}
      />,
    );
    const paths = markPaths(container);
    expect(paths.length).toBe(2);
    for (const path of paths) {
      for (const x of xCoords(path.getAttribute('d') ?? '')) {
        expect(x).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('shows category names as y tick labels', () => {
    render(<BarChart categories={categories} series={seriesTwo} orientation="horizontal" />);
    for (const category of categories) {
      expect(screen.getByText(category)).toBeInTheDocument();
    }
  });

  it('snaps to the category under a non-zero vertical pointer position', () => {
    render(<BarChart categories={categories} series={seriesHover} orientation="horizontal" />);
    const svg = screen.getByRole('img');
    mockSvgRect(svg);

    // MEASURED_HEIGHT is 280; this y lands within the third ('Mar') band.
    pointerMoveAtY(svg, 250);

    const tooltip = screen.getByRole('presentation');
    expect(within(tooltip).getByText('Mar')).toBeInTheDocument();
    expect(within(tooltip).getByText('44')).toBeInTheDocument();
  });
});

describe('BarChart — accessibility', () => {
  it('exposes an img role with an accessible name', () => {
    render(<BarChart categories={categories} series={seriesTwo} label="Monthly totals" />);
    expect(screen.getByRole('img', { name: 'Monthly totals' })).toBeInTheDocument();
  });

  it('defaults the accessible name to the joined series labels', () => {
    render(<BarChart categories={categories} series={seriesTwo} />);
    expect(screen.getByRole('img', { name: 'Alpha, Beta' })).toBeInTheDocument();
  });

  it('passes an axe accessibility audit', async () => {
    const { container } = render(<BarChart categories={categories} series={seriesTwo} />);
    const results = await runAxe(container);
    expect(results).toHaveNoViolations();
  });
});

describe('BarChart — value labels and bar shape', () => {
  function valueLabels(container: Element): string[] {
    return Array.from(
      container.querySelectorAll('svg > g[aria-hidden="true"]:last-of-type text'),
    ).map((t) => t.textContent ?? '');
  }

  it('renders no value labels by default', () => {
    const { container } = render(
      <BarChart categories={categories} series={seriesTwo} showXAxis={false} showYAxis={false} />,
    );
    expect(container.querySelectorAll('text')).toHaveLength(0);
  });

  it('writes each grouped value at its bar end', () => {
    const { container } = render(
      <BarChart
        categories={categories}
        series={seriesTwo}
        showValueLabels
        showXAxis={false}
        showYAxis={false}
        formatters={{ value: (v, ctx) => (ctx.location === 'label' ? `${v}!` : String(v)) }}
      />,
    );
    expect(valueLabels(container).sort()).toEqual(['-8!', '10!', '12!', '20!', '5!'].sort());

    const negative = Array.from(container.querySelectorAll('text')).find(
      (t) => t.textContent === '-8!',
    );
    expect(negative).toHaveAttribute('dy', '0.71em');
  });

  it('labels the total of each stack side', () => {
    const { container } = render(
      <BarChart
        categories={['A', 'B']}
        series={[
          { id: 'a', data: [10, 4] },
          { id: 'b', data: [5, -3] },
        ]}
        stacked
        showValueLabels
        showXAxis={false}
        showYAxis={false}
      />,
    );
    expect(valueLabels(container).sort()).toEqual(['-3', '15', '4'].sort());
  });

  it('keeps room for the labels inside the svg', () => {
    const { container } = render(
      <BarChart
        categories={['A']}
        series={[{ id: 'a', data: [100] }]}
        yDomain={[0, 100]}
        showValueLabels
        showXAxis={false}
        showYAxis={false}
      />,
    );
    const label = Array.from(container.querySelectorAll('text')).find(
      (t) => t.textContent === '100',
    );
    expect(Number(label?.getAttribute('y'))).toBeGreaterThan(12);
  });

  it('puts horizontal labels after the bar end', () => {
    const { container } = render(
      <BarChart
        orientation="horizontal"
        categories={['A']}
        series={[{ id: 'a', data: [100] }]}
        showValueLabels
        showXAxis={false}
        showYAxis={false}
      />,
    );
    const bar = markPaths(container)[0].getAttribute('d') ?? '';
    const label = Array.from(container.querySelectorAll('text')).find(
      (t) => t.textContent === '100',
    );
    expect(label).toHaveAttribute('text-anchor', 'start');
    expect(Number(label?.getAttribute('x'))).toBeGreaterThan(Math.max(...xCoords(bar)));
    expect(Number(label?.getAttribute('x'))).toBeLessThan(600);
  });

  it('caps the bar thickness and centres the bar in its band', () => {
    const { container } = render(
      <BarChart
        categories={['A']}
        series={[{ id: 'a', data: [10] }]}
        maxBarSize={20}
        barRadius={0}
        showXAxis={false}
        showYAxis={false}
      />,
    );
    const xs = xCoords(markPaths(container)[0].getAttribute('d') ?? '');
    const left = Math.min(...xs);
    const right = Math.max(...xs);
    expect(right - left).toBeCloseTo(20, 1);
    expect((left + right) / 2).toBeCloseTo(296, 0);
  });

  it('sets the corner radius', () => {
    const { container, rerender } = render(
      <BarChart categories={['A']} series={[{ id: 'a', data: [10] }]} barRadius={0} />,
    );
    expect(markPaths(container)[0].getAttribute('d')).not.toContain('Q');
    rerender(<BarChart categories={['A']} series={[{ id: 'a', data: [10] }]} barRadius={8} />);
    const d = markPaths(container)[0].getAttribute('d') ?? '';
    const ys = yCoords(d);
    expect(d).toContain('Q');
    expect(ys[1] - ys[2]).toBeCloseTo(8, 1);
  });
});

describe('BarChart — palette', () => {
  it('adds a palette class to the root only for the sequential palette', () => {
    const categorical = render(<BarChart categories={categories} series={seriesTwo} />);
    const sequential = render(
      <BarChart categories={categories} series={seriesTwo} palette="sequential" />,
    );
    const rootClasses = (r: { container: Element }) =>
      (r.container.firstElementChild?.className ?? '').split(' ').filter(Boolean);
    expect(rootClasses(sequential).length).toBeGreaterThan(rootClasses(categorical).length);
  });
});
