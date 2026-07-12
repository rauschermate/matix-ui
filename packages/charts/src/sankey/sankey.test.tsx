import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, runAxe, screen } from '../test-utils';
import type { SankeyLinkInput, SankeyNodeInput } from '../core/sankey';
import { Sankey } from './sankey';

const nodes: SankeyNodeInput[] = [
  { id: 'visits', label: 'Visits' },
  { id: 'signup', label: 'Signup' },
  { id: 'bounce', label: 'Bounce' },
  { id: 'paid', label: 'Paid' },
  { id: 'churn', label: 'Churn' },
];

const links: SankeyLinkInput[] = [
  { source: 'visits', target: 'signup', value: 60 },
  { source: 'visits', target: 'bounce', value: 40 },
  { source: 'signup', target: 'paid', value: 35 },
  { source: 'signup', target: 'churn', value: 25 },
];

function nodeRects(container: Element): NodeListOf<SVGRectElement> {
  return container.querySelectorAll('svg g[aria-hidden="true"] rect');
}

function ribbons(container: Element): NodeListOf<SVGPathElement> {
  return container.querySelectorAll('svg g[aria-hidden="true"] path');
}

describe('Sankey', () => {
  it('renders one rect per node and one ribbon per valid link', () => {
    const { container } = render(<Sankey nodes={nodes} links={links} animate={false} />);
    expect(nodeRects(container)).toHaveLength(5);
    expect(ribbons(container)).toHaveLength(4);
  });

  it('drops links to unknown nodes, self-loops, and non-positive values', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(
      <Sankey
        nodes={[{ id: 'a' }, { id: 'b' }]}
        links={[
          { source: 'a', target: 'b', value: 10 },
          { source: 'a', target: 'ghost', value: 5 },
          { source: 'a', target: 'a', value: 5 },
          { source: 'b', target: 'a', value: 0 },
        ]}
        animate={false}
      />,
    );
    expect(ribbons(container)).toHaveLength(1);
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('unknown node'));
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('self-loop'));
    warning.mockRestore();
  });

  it('ribbon stroke width scales with flow value', () => {
    // StyleX emits the geometry-driven width as an inline custom property;
    // jsdom can't resolve the var() the class references, so read it directly.
    const { container } = render(<Sankey nodes={nodes} links={links} animate={false} />);
    const widths = [...ribbons(container)].map((p) =>
      Number(/--x-strokeWidth:\s*([\d.]+)/.exec(p.getAttribute('style') ?? '')?.[1] ?? 'NaN'),
    );
    expect(widths).toHaveLength(4);
    for (const w of widths) expect(Number.isFinite(w)).toBe(true);
    // The 60-value visits→signup ribbon is the thickest, the 25-value
    // signup→churn the thinnest.
    expect(Math.max(...widths)).toBeGreaterThan(Math.min(...widths));
  });

  it('shows node labels, hidden when showLabels is false', () => {
    const { rerender } = render(<Sankey nodes={nodes} links={links} animate={false} />);
    expect(screen.getByText('Visits')).toBeInTheDocument();
    expect(screen.getByText('Paid')).toBeInTheDocument();
    rerender(<Sankey nodes={nodes} links={links} showLabels={false} animate={false} />);
    expect(screen.queryByText('Visits')).not.toBeInTheDocument();
  });

  it('shows a node tooltip on rect hover and clears on leave', () => {
    const { container } = render(<Sankey nodes={nodes} links={links} showLabels={false} />);
    const svg = screen.getByRole('img');
    const visits = nodeRects(container)[0];

    fireEvent.pointerMove(visits);
    const tooltip = screen.getByRole('presentation');
    // Visits throughput = 60 + 40 = 100.
    expect(tooltip).toHaveTextContent('Visits');
    expect(tooltip).toHaveTextContent('100');

    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });

  it('shows a source → target tooltip on ribbon hover', () => {
    const { container } = render(<Sankey nodes={nodes} links={links} showLabels={false} />);
    const firstRibbon = ribbons(container)[0];
    fireEvent.pointerMove(firstRibbon);
    const tooltip = screen.getByRole('presentation');
    expect(tooltip).toHaveTextContent('→');
  });

  it('exposes an accessible name and supports showLabel titling', () => {
    const { rerender } = render(<Sankey nodes={nodes} links={links} label="User flow" />);
    expect(screen.getByRole('img', { name: 'User flow' })).toBeInTheDocument();

    rerender(<Sankey nodes={nodes} links={links} label="User flow" showLabel />);
    const title = screen.getByText('User flow');
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('aria-labelledby', title.id);
    expect(svg).not.toHaveAttribute('aria-label');
  });

  it('defaults the accessible name to the joined node labels', () => {
    render(
      <Sankey
        nodes={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ]}
        links={[]}
      />,
    );
    expect(screen.getByRole('img', { name: 'A, B' })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Sankey nodes={nodes} links={links} label="User flow" />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
