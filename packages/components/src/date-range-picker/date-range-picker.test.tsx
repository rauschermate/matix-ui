import { render, screen, within, runAxe } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import * as stylex from '@stylexjs/stylex';
import { DateRangePicker } from './date-range-picker';
import { DateRangeCalendar } from './date-range-calendar';
import { styles } from './date-range-picker.styles';

const hasStyle = (el: HTMLElement, style: stylex.StyleXStyles) =>
  (stylex.props(style).className ?? '').split(' ').every((c) => el.classList.contains(c));

describe('DateRangeCalendar', () => {
  it('previews the range on hover, but marks only the committed range as selected', async () => {
    const { user } = render(
      <DateRangeCalendar defaultValue={{ from: new Date(2026, 5, 10), to: null }} />,
    );
    const day = (n: number) =>
      screen.getByRole('gridcell', { name: new RegExp(`June ${n}, 2026`) });

    await user.hover(day(14));
    expect(hasStyle(day(12), styles.cellInRange)).toBe(true);
    expect(hasStyle(day(14), styles.cellRangeEnd)).toBe(true);
    expect(screen.getAllByRole('gridcell', { selected: true })).toEqual([day(10)]);

    await user.unhover(day(14));
    expect(hasStyle(day(12), styles.cellInRange)).toBe(false);
  });

  it('swaps the endpoints when the second pick is before the first', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <DateRangeCalendar
        defaultValue={{ from: new Date(2026, 5, 10), to: null }}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('gridcell', { name: /June 4, 2026/ }));
    const range = onValueChange.mock.lastCall?.[0] as { from: Date; to: Date };
    expect([range.from.getDate(), range.to.getDate()]).toEqual([4, 10]);
  });
});

describe('DateRangePicker', () => {
  it('renders trigger with placeholder', () => {
    render(<DateRangePicker aria-label="Date range" placeholder="Pick dates" />);
    expect(screen.getByRole('button', { name: /^Date range/ })).toBeInTheDocument();
    expect(screen.getByText('Pick dates')).toBeInTheDocument();
  });

  it('opens a range calendar on click', async () => {
    const { user } = render(<DateRangePicker aria-label="Date range" />);
    await user.click(screen.getByRole('button', { name: /^Date range/ }));
    expect(await screen.findByRole('grid')).toBeInTheDocument();
  });

  it('reports a range after picking start and end', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <DateRangePicker
        aria-label="Date range"
        defaultValue={{ from: new Date(2026, 5, 10), to: null }}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: /^Date range/ }));
    await screen.findByRole('grid');
    await user.click(screen.getByText('15'));
    expect(onValueChange).toHaveBeenCalled();
  });

  it('passes axe accessibility audit when closed', async () => {
    const { container } = render(<DateRangePicker aria-label="Date range" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations when open', async () => {
    const { container, user } = render(<DateRangePicker aria-label="Date range" />);
    await user.click(screen.getByRole('button', { name: /^Date range/ }));
    await screen.findByRole('grid');
    expect(await runAxe(container)).toHaveNoViolations();
  });

  it('wraps gridcells in rows', async () => {
    const { user } = render(<DateRangePicker aria-label="Date range" />);
    await user.click(screen.getByRole('button', { name: /^Date range/ }));
    const grid = await screen.findByRole('grid');
    for (const cell of within(grid).getAllByRole('gridcell')) {
      expect(cell.parentElement).toHaveAttribute('role', 'row');
    }
  });

  it('moves DOM focus with arrow keys', async () => {
    const { user } = render(
      <DateRangePicker
        aria-label="Date range"
        defaultValue={{ from: new Date(2026, 5, 10), to: null }}
      />,
    );
    await user.click(screen.getByRole('button', { name: /^Date range/ }));
    const grid = await screen.findByRole('grid');
    const start = within(grid).getByRole('gridcell', { selected: true });
    start.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toHaveAccessibleName(/June 11, 2026/);
  });

  it('keeps a focusable day after changing month', async () => {
    const { user } = render(
      <DateRangePicker
        aria-label="Date range"
        defaultValue={{ from: new Date(2026, 0, 31), to: null }}
      />,
    );
    await user.click(screen.getByRole('button', { name: /^Date range/ }));
    const grid = await screen.findByRole('grid');
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    const tabbable = within(grid)
      .getAllByRole('gridcell')
      .filter((c) => c.tabIndex === 0);
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]).toHaveAccessibleName(/February 28, 2026/);
  });
});
