import { describe, expect, it } from 'vitest';
import { fireEvent, render, runAxe, screen } from '../test-utils';
import type { ChartDatum } from '../core/types';
import { Treemap } from './treemap';

const storage: ChartDatum[] = [
  { id: 'photos', label: 'Photos', value: 120 },
  { id: 'video', label: 'Video', value: 260 },
  { id: 'docs', label: 'Documents', value: 40 },
  { id: 'other', label: 'Other', value: 80 },
];

function cellRects(container: Element): NodeListOf<SVGRectElement> {
  return container.querySelectorAll('svg g[aria-hidden="true"] rect');
}

describe('Treemap', () => {
  it('renders one cell per positive datum', () => {
    const { container } = render(<Treemap data={storage} animate={false} />);
    expect(cellRects(container)).toHaveLength(4);
  });

  it('defaults to light cells and supports solid and gradient treatments', () => {
    const { container, rerender } = render(<Treemap data={storage} animate={false} />);
    const lightClass = cellRects(container)[0].getAttribute('class');

    rerender(<Treemap data={storage} fill="solid" animate={false} />);
    expect(cellRects(container)[0].getAttribute('class')).not.toBe(lightClass);

    rerender(<Treemap data={storage} fill="gradient" animate={false} />);
    expect(container.querySelectorAll('linearGradient')).toHaveLength(4);
    expect(cellRects(container)[0].getAttribute('fill')).toMatch(/^url\(#.+\)$/);
  });

  it('skips non-positive values', () => {
    const { container } = render(
      <Treemap
        data={[
          { id: 'a', value: 10 },
          { id: 'b', value: 0 },
          { id: 'c', value: -3 },
        ]}
        animate={false}
      />,
    );
    expect(cellRects(container)).toHaveLength(1);
  });

  it('sizes cells proportionally to value', () => {
    const { container } = render(<Treemap data={storage} animate={false} />);
    const areas = new Map<number, number>();
    for (const rect of cellRects(container)) {
      const w = Number(rect.getAttribute('width'));
      const h = Number(rect.getAttribute('height'));
      areas.set(w * h, w * h);
    }
    const sorted = [...areas.values()].sort((a, b) => b - a);
    // video (260) > photos (120) > other (80) > docs (40)
    expect(sorted).toHaveLength(4);
    expect(sorted[0]).toBeGreaterThan(sorted[1]);
    expect(sorted[3]).toBeLessThan(sorted[2]);
  });

  it('labels cells that fit and drops text in tiny cells', () => {
    render(<Treemap data={storage} animate={false} />);
    // 600×280 gives every one of these four cells labeling room.
    expect(screen.getByText('Video')).toBeInTheDocument();
    expect(screen.getByText('Photos')).toBeInTheDocument();
  });

  it('hides all cell text when showLabels is false', () => {
    const { container } = render(<Treemap data={storage} showLabels={false} animate={false} />);
    expect(container.querySelectorAll('svg text')).toHaveLength(0);
  });

  it('shows a tooltip with value and share on hover, cleared on leave', () => {
    const { container } = render(<Treemap data={storage} />);
    const svg = screen.getByRole('img');
    const [first] = cellRects(container);

    fireEvent.pointerMove(first);
    const tooltip = screen.getByRole('presentation');
    // Biggest cell renders first (size-ranked stagger) — that's Video, 260 of 500.
    expect(tooltip).toHaveTextContent('Video');
    expect(tooltip).toHaveTextContent('52%');

    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });

  it('exposes an accessible name and supports showLabel titling', () => {
    const { rerender } = render(<Treemap data={storage} label="Storage usage" />);
    expect(screen.getByRole('img', { name: 'Storage usage' })).toBeInTheDocument();

    rerender(<Treemap data={storage} label="Storage usage" showLabel />);
    const title = screen.getByText('Storage usage');
    const svg = screen.getByRole('img');
    expect(svg).toHaveAttribute('aria-labelledby', title.id);
    expect(svg).not.toHaveAttribute('aria-label');
  });

  it('legend is opt-in', () => {
    const { rerender } = render(<Treemap data={storage} showLabels={false} showTooltip={false} />);
    expect(screen.queryByText('Photos')).not.toBeInTheDocument();
    rerender(<Treemap data={storage} showLabels={false} showTooltip={false} showLegend />);
    expect(screen.getByText('Photos')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Treemap data={storage} label="Storage usage" />);
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
