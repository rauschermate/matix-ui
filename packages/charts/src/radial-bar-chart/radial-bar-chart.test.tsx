import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, runAxe, screen } from '../test-utils';
import type { ChartDatum } from '../core/types';
import { RadialBarChart } from './radial-bar-chart';

const metrics: ChartDatum[] = [
  { id: 'sales', label: 'Sales', value: 82 },
  { id: 'marketing', label: 'Marketing', value: 64 },
  { id: 'support', label: 'Support', value: 45 },
];

function ringPaths(container: Element): NodeListOf<SVGPathElement> {
  return container.querySelectorAll('svg g[aria-hidden="true"] path');
}

function firstPoint(d: string): { x: number; y: number } {
  const match = d.match(/^M(-?\d+\.?\d*),(-?\d+\.?\d*)/);
  return { x: Number(match?.[1]), y: Number(match?.[2]) };
}

describe('RadialBarChart', () => {
  it('renders one track and one value arc per positive datum', () => {
    const { container } = render(<RadialBarChart data={metrics} animate={false} />);
    // 3 rings, each with a track + a value arc.
    expect(ringPaths(container)).toHaveLength(6);
  });

  it('supports solid, light, and gradient value-arc treatments', () => {
    const { container, rerender } = render(<RadialBarChart data={metrics} animate={false} />);
    const solidClass = ringPaths(container)[1].getAttribute('class');

    rerender(<RadialBarChart data={metrics} fill="light" animate={false} />);
    expect(ringPaths(container)[1].getAttribute('class')).not.toBe(solidClass);

    rerender(<RadialBarChart data={metrics} fill="gradient" animate={false} />);
    expect(container.querySelectorAll('linearGradient')).toHaveLength(3);
    expect(ringPaths(container)[1].getAttribute('stroke')).toMatch(/^url\(#.+\)$/);
  });

  it('renders only a track for non-positive or non-finite values', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(
      <RadialBarChart
        data={[
          { id: 'a', value: 10 },
          { id: 'b', value: 0 },
          { id: 'c', value: -5 },
          { id: 'd', value: Number.NaN },
        ]}
        max={10}
        animate={false}
      />,
    );
    // 4 tracks (one per ring) + 1 value arc (only 'a' is positive).
    expect(ringPaths(container)).toHaveLength(5);
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('non-finite value'));
    warning.mockRestore();
  });

  it('draws a value arc sweep proportional to value / max', () => {
    const { container } = render(
      <RadialBarChart
        data={[{ id: 'a', value: 50 }]}
        max={100}
        startAngle={0}
        endAngle={360}
        animate={false}
      />,
    );
    const [track, value] = ringPaths(container);
    // The track sweeps the full 360° — full-circle form (two `A` commands).
    expect((track.getAttribute('d') ?? '').match(/A/g)).toHaveLength(2);
    // The value arc sweeps half of that (50/100) — a single partial arc.
    expect((value.getAttribute('d') ?? '').match(/A/g)).toHaveLength(1);
  });

  it('clamps values above max', () => {
    const { container: over } = render(
      <RadialBarChart data={[{ id: 'a', value: 150 }]} max={100} animate={false} />,
    );
    const { container: atMax } = render(
      <RadialBarChart data={[{ id: 'a', value: 100 }]} max={100} animate={false} />,
    );
    const overD = ringPaths(over)[1].getAttribute('d');
    const atMaxD = ringPaths(atMax)[1].getAttribute('d');
    expect(overD).toBe(atMaxD);
  });

  it('renders the first datum as the outermost ring', () => {
    const { container } = render(
      <RadialBarChart
        data={[
          { id: 'a', value: 50 },
          { id: 'b', value: 50 },
        ]}
        max={100}
        startAngle={0}
        animate={false}
      />,
    );
    const paths = ringPaths(container);
    const outerValue = firstPoint(paths[1].getAttribute('d') ?? '');
    const innerValue = firstPoint(paths[3].getAttribute('d') ?? '');
    expect(outerValue.y).toBeLessThan(innerValue.y);
  });

  it('exposes an accessible name from label, falling back to ring labels', () => {
    const { rerender } = render(<RadialBarChart data={metrics} label="Quarterly metrics" />);
    expect(screen.getByRole('img', { name: 'Quarterly metrics' })).toBeInTheDocument();
    rerender(<RadialBarChart data={metrics} />);
    expect(screen.getByRole('img', { name: 'Sales, Marketing, Support' })).toBeInTheDocument();
  });

  it('shows the label as a visible title only when showLabel is set', () => {
    const { rerender } = render(<RadialBarChart data={metrics} label="Quarterly metrics" />);
    expect(screen.queryByText('Quarterly metrics')).not.toBeInTheDocument();
    rerender(<RadialBarChart data={metrics} label="Quarterly metrics" showLabel />);
    const title = screen.getByText('Quarterly metrics');
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('aria-labelledby', title.id);
    expect(svg).not.toHaveAttribute('aria-label');
  });

  it('shows a tooltip with value and % of max on ring hover, cleared on leave', () => {
    const { container } = render(<RadialBarChart data={metrics} max={100} />);
    const svg = screen.getByRole('img');
    const [, salesValue] = ringPaths(container);

    fireEvent.pointerMove(salesValue);
    const tooltip = screen.getByRole('presentation');
    expect(tooltip).toHaveTextContent('Sales');
    expect(tooltip).toHaveTextContent('82%');

    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });

  it('renders a legend for multiple rings and none for a single ring', () => {
    const { rerender } = render(<RadialBarChart data={metrics} showTooltip={false} />);
    expect(screen.getByText('Sales')).toBeInTheDocument();
    expect(screen.getByText('Support')).toBeInTheDocument();
    rerender(<RadialBarChart data={[metrics[0]]} showTooltip={false} />);
    expect(screen.queryByText('Sales')).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<RadialBarChart data={metrics} label="Quarterly metrics" />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
