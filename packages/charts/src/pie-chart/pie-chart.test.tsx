import { describe, expect, it, vi } from 'vitest';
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

  it('supports solid, light, and gradient slice treatments', () => {
    const { container, rerender } = render(<PieChart data={traffic} animate={false} />);
    const solidClass = slicePaths(container)[0].getAttribute('class');
    expect(container.querySelector('linearGradient')).toBeNull();

    rerender(<PieChart data={traffic} fill="light" animate={false} />);
    expect(slicePaths(container)[0].getAttribute('class')).not.toBe(solidClass);
    expect(container.querySelector('linearGradient')).toBeNull();

    rerender(<PieChart data={traffic} fill="gradient" animate={false} />);
    expect(container.querySelectorAll('linearGradient')).toHaveLength(3);
    expect(slicePaths(container)[0].getAttribute('stroke')).toMatch(/^url\(#.+\)$/);
  });

  it('skips non-positive and non-finite values', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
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
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('non-finite value'));
    warning.mockRestore();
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

  it('renders a full-radius stroke for a pie and a thinner band for a donut', () => {
    // Slices are stroked arcs; the ring thickness rides in the stroke width
    // (StyleX emits it as an inline custom property jsdom can read directly).
    const strokeWidth = (el: Element) =>
      Number(/--x-strokeWidth:\s*([\d.]+)/.exec(el.getAttribute('style') ?? '')?.[1] ?? 'NaN');

    const { container, rerender } = render(
      <PieChart data={[{ id: 'all', value: 1 }]} animate={false} />,
    );
    const pieWidth = strokeWidth(slicePaths(container)[0]);
    expect(pieWidth).toBeGreaterThan(0);

    rerender(<PieChart data={[{ id: 'all', value: 1 }]} innerRadius={0.6} animate={false} />);
    const donutWidth = strokeWidth(slicePaths(container)[0]);
    // A donut's band is thinner than a pie's full radius at the same size.
    expect(donutWidth).toBeLessThan(pieWidth);
    expect(donutWidth).toBeGreaterThan(0);
  });

  it('exposes an accessible name from label, falling back to slice labels', () => {
    const { rerender } = render(<PieChart data={traffic} label="Traffic sources" />);
    expect(screen.getByRole('img', { name: 'Traffic sources' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Data for Traffic sources' })).toHaveTextContent(
      'Organic:',
    );
    rerender(<PieChart data={traffic} />);
    expect(screen.getByRole('img', { name: 'Organic, Paid, Referral' })).toBeInTheDocument();
  });

  it('translates the generated table and the legend', () => {
    render(
      <PieChart
        data={traffic}
        label="Sources"
        labels={{
          legend: 'Légende',
          tableCaption: (label) => `Données : ${label}`,
          category: 'Catégorie',
          value: 'Valeur',
        }}
      />,
    );
    const table = screen.getByRole('table', { name: 'Données : Sources' });
    expect(screen.getByRole('columnheader', { name: 'Catégorie' })).toBeInTheDocument();
    expect(table).toHaveTextContent('Valeur');
    expect(screen.getByRole('list', { name: 'Légende' })).toBeInTheDocument();
  });

  it('allows automatic accessible data to be suppressed', () => {
    render(<PieChart data={traffic} label="Traffic sources" accessibleData={null} />);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('img')).not.toHaveAttribute('aria-describedby');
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

    fireEvent.pointerMove(organic);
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
