import { describe, expect, it } from 'vitest';
import { fireEvent, render, runAxe, screen } from '../test-utils';
import type { ChartDatum } from '../core/types';
import { PieChart } from './pie-chart';

const traffic: ChartDatum[] = [
  { id: 'organic', label: 'Organic', value: 4200 },
  { id: 'paid', label: 'Paid', value: 2100 },
  { id: 'referral', label: 'Referral', value: 700 },
];

function slicePaths(container: Element): NodeListOf<SVGPathElement> {
  return container.querySelectorAll('svg g[aria-hidden="true"] path');
}

describe('PieChart', () => {
  it('renders one slice per positive datum', () => {
    const { container } = render(<PieChart data={traffic} animate={false} />);
    expect(slicePaths(container)).toHaveLength(3);
  });

  it('skips non-positive and non-finite values', () => {
    const { container } = render(
      <PieChart
        data={[
          { id: 'a', value: 10 },
          { id: 'b', value: 0 },
          { id: 'c', value: -5 },
          { id: 'd', value: Number.NaN },
        ]}
        animate={false}
      />,
    );
    // Only 'a' survives — a lone full-circle slice.
    expect(slicePaths(container)).toHaveLength(1);
  });

  it('renders nothing when every value is non-positive', () => {
    const { container } = render(
      <PieChart
        data={[
          { id: 'a', value: 0 },
          { id: 'b', value: -1 },
        ]}
        animate={false}
      />,
    );
    expect(slicePaths(container)).toHaveLength(0);
  });

  it('a single-datum full circle closes into a disc, and a donut into a ring', () => {
    const { container, rerender } = render(
      <PieChart data={[{ id: 'all', value: 1 }]} animate={false} />,
    );
    const disc = slicePaths(container)[0].getAttribute('d') ?? '';
    expect(disc.match(/M/g)).toHaveLength(1);

    rerender(<PieChart data={[{ id: 'all', value: 1 }]} innerRadius={0.6} animate={false} />);
    const ring = slicePaths(container)[0].getAttribute('d') ?? '';
    // Ring = outer subpath + counter-wound inner subpath for the hole.
    expect(ring.match(/M/g)).toHaveLength(2);
  });

  it('exposes an accessible name from label, falling back to slice labels', () => {
    const { rerender } = render(<PieChart data={traffic} label="Traffic sources" />);
    expect(screen.getByRole('img', { name: 'Traffic sources' })).toBeInTheDocument();
    rerender(<PieChart data={traffic} />);
    expect(screen.getByRole('img', { name: 'Organic, Paid, Referral' })).toBeInTheDocument();
  });

  it('shows the label as a visible title only when showLabel is set', () => {
    const { rerender } = render(<PieChart data={traffic} label="Traffic sources" />);
    expect(screen.queryByText('Traffic sources')).not.toBeInTheDocument();
    rerender(<PieChart data={traffic} label="Traffic sources" showLabel />);
    const title = screen.getByText('Traffic sources');
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('aria-labelledby', title.id);
    expect(svg).not.toHaveAttribute('aria-label');
  });

  it('shows a tooltip with value and share on slice hover, cleared on leave', () => {
    const { container } = render(<PieChart data={traffic} />);
    const svg = screen.getByRole('img');
    const [organic] = slicePaths(container);

    fireEvent.pointerEnter(organic);
    const tooltip = screen.getByRole('presentation');
    expect(tooltip).toHaveTextContent('Organic');
    expect(tooltip).toHaveTextContent('60%');

    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });

  it('renders a legend for multiple slices and none for a single slice', () => {
    const { rerender } = render(<PieChart data={traffic} showTooltip={false} />);
    expect(screen.getByText('Organic')).toBeInTheDocument();
    expect(screen.getByText('Referral')).toBeInTheDocument();
    rerender(<PieChart data={[traffic[0]]} showTooltip={false} />);
    expect(screen.queryByText('Organic')).not.toBeInTheDocument();
  });

  it('honors a partial sweep via startAngle/endAngle', () => {
    // Sweep 0° → 180° puts every slice in the right half of the disc, so
    // no command endpoint may land left of the center (MEASURED_WIDTH / 2).
    const { container } = render(
      <PieChart
        data={[
          { id: 'a', value: 1 },
          { id: 'b', value: 1 },
        ]}
        startAngle={0}
        endAngle={180}
        animate={false}
      />,
    );
    for (const path of slicePaths(container)) {
      const commands = path.getAttribute('d')!.match(/[MLA][^MLAZ]*/g) ?? [];
      for (const cmd of commands) {
        const n = (cmd.slice(1).match(/-?\d+\.?\d*/g) ?? []).map(Number);
        const endpointX = cmd[0] === 'A' ? n[n.length - 2] : n[0];
        expect(endpointX).toBeGreaterThanOrEqual(300 - 0.5);
      }
    }
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<PieChart data={traffic} label="Traffic sources" />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
