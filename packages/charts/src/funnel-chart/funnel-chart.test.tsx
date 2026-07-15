import { describe, expect, it, vi } from 'vitest';
import { fireEvent, MEASURED_WIDTH, render, runAxe, screen } from '../test-utils';
import { formatValue } from '../core/format';
import type { ChartDatum } from '../core/types';
import { FunnelChart } from './funnel-chart';

const signups: ChartDatum[] = [
  { id: 'visits', label: 'Visits', value: 12400 },
  { id: 'signups', label: 'Signups', value: 4900 },
  { id: 'activated', label: 'Activated', value: 2300 },
  { id: 'paid', label: 'Paid', value: 940 },
];

function funnelPaths(container: Element): NodeListOf<SVGPathElement> {
  return container.querySelectorAll('svg g[aria-hidden="true"] path');
}

function parseD(d: string): number[] {
  return (d.match(/-?\d+\.?\d*/g) ?? []).map(Number);
}

describe('FunnelChart', () => {
  it('renders one trapezoid per positive datum', () => {
    const { container } = render(<FunnelChart data={signups} animate={false} />);
    expect(funnelPaths(container)).toHaveLength(4);
  });

  it('supports solid, light, and gradient segment treatments', () => {
    const { container, rerender } = render(<FunnelChart data={signups} animate={false} />);
    const solidClass = funnelPaths(container)[0].getAttribute('class');

    rerender(<FunnelChart data={signups} fill="light" animate={false} />);
    expect(funnelPaths(container)[0].getAttribute('class')).not.toBe(solidClass);

    rerender(<FunnelChart data={signups} fill="gradient" animate={false} />);
    expect(container.querySelectorAll('linearGradient')).toHaveLength(4);
    expect(funnelPaths(container)[0].getAttribute('fill')).toMatch(/^url\(#.+\)$/);
  });

  it('skips non-positive and non-finite values', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(
      <FunnelChart
        data={[
          { id: 'a', value: 10 },
          { id: 'b', value: 0 },
          { id: 'c', value: -5 },
          { id: 'd', value: Number.NaN },
        ]}
        animate={false}
      />,
    );
    expect(funnelPaths(container)).toHaveLength(1);
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('non-finite value'));
    warning.mockRestore();
  });

  it('sizes stage widths proportionally, with the max stage spanning the funnel area', () => {
    const { container } = render(
      <FunnelChart
        data={[
          { id: 'a', value: 1000 },
          { id: 'b', value: 500 },
        ]}
        showLabels={false}
        animate={false}
      />,
    );
    const paths = funnelPaths(container);

    const [ax0, , ax1] = parseD(paths[0].getAttribute('d')!);
    const widthA = ax1 - ax0;
    // No gutter (showLabels off), so the max stage spans the full width.
    expect(widthA).toBeCloseTo(MEASURED_WIDTH, 0);

    const [bx0, , bx1] = parseD(paths[1].getAttribute('d')!);
    const widthB = bx1 - bx0;
    expect(widthB).toBeCloseTo(widthA / 2, 0);
  });

  it('renders the last stage as a rectangle (top width equals bottom width)', () => {
    const { container } = render(
      <FunnelChart
        data={[
          { id: 'a', value: 1000 },
          { id: 'b', value: 250 },
        ]}
        showLabels={false}
        animate={false}
      />,
    );
    const paths = funnelPaths(container);
    const [x0, , x1, , x2, , x3] = parseD(paths[1].getAttribute('d')!);
    const topWidth = x1 - x0;
    const bottomWidth = x2 - x3;
    expect(bottomWidth).toBeCloseTo(topWidth, 5);
  });

  it('renders stages top to bottom in the given order', () => {
    const { container } = render(<FunnelChart data={signups} animate={false} />);
    const paths = funnelPaths(container);
    const [, y0] = parseD(paths[0].getAttribute('d')!);
    const [, y1] = parseD(paths[1].getAttribute('d')!);
    expect(y0).toBeLessThan(y1);
  });

  it('shows stage labels and formatted values when showLabels, hides them when false', () => {
    const { rerender } = render(<FunnelChart data={signups} animate={false} />);
    expect(screen.getByText('Visits')).toBeInTheDocument();
    expect(screen.getByText(formatValue(12400))).toBeInTheDocument();

    rerender(<FunnelChart data={signups} showLabels={false} animate={false} />);
    expect(screen.queryByText('Visits')).not.toBeInTheDocument();
  });

  it('shows a tooltip with value and conversion share from the first stage, cleared on leave', () => {
    const { container } = render(<FunnelChart data={signups} />);
    const svg = screen.getByRole('img');
    const [, , , paid] = funnelPaths(container);

    fireEvent.pointerMove(paid);
    const tooltip = screen.getByRole('presentation');
    expect(tooltip).toHaveTextContent('Paid');
    expect(tooltip).toHaveTextContent(formatValue(940));
    expect(tooltip).toHaveTextContent('7.6%');

    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });

  it('exposes an accessible name from label, falling back to stage labels', () => {
    const { rerender } = render(<FunnelChart data={signups} label="Signup funnel" />);
    expect(screen.getByRole('img', { name: 'Signup funnel' })).toBeInTheDocument();
    rerender(<FunnelChart data={signups} />);
    expect(
      screen.getByRole('img', { name: 'Visits, Signups, Activated, Paid' }),
    ).toBeInTheDocument();
  });

  it('shows the label as a visible title only when showLabel is set', () => {
    const { rerender } = render(<FunnelChart data={signups} label="Signup funnel" />);
    expect(screen.queryByText('Signup funnel')).not.toBeInTheDocument();
    rerender(<FunnelChart data={signups} label="Signup funnel" showLabel />);
    const title = screen.getByText('Signup funnel');
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('aria-labelledby', title.id);
    expect(svg).not.toHaveAttribute('aria-label');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<FunnelChart data={signups} label="Signup funnel" />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
