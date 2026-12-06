import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Calendar } from './calendar';
import { addMonths } from './date-utils';

const JUNE_10 = new Date(2026, 5, 10);

describe('Calendar', () => {
  it('renders a grid with weekday headers', () => {
    render(<Calendar defaultValue={JUNE_10} />);
    expect(screen.getByRole('grid', { name: 'Calendar' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').length).toBe(7);
  });

  it('marks the selected day', () => {
    render(<Calendar defaultValue={JUNE_10} />);
    const selected = screen.getByRole('gridcell', { selected: true });
    expect(selected).toBeInTheDocument();
  });

  it('calls onValueChange when a day is clicked', async () => {
    const onValueChange = vi.fn();
    const { user } = render(<Calendar defaultValue={JUNE_10} onValueChange={onValueChange} />);
    await user.click(screen.getByText('15'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    const picked = onValueChange.mock.lastCall?.[0] as Date;
    expect(picked.getDate()).toBe(15);
  });

  it('navigates to the previous month', async () => {
    const { user } = render(<Calendar defaultValue={JUNE_10} />);
    // Month label is locale-formatted — compute the expectation the same way.
    const may = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(
      new Date(2026, 4, 1),
    );
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(await screen.findByText(may)).toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(<Calendar defaultValue={JUNE_10} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Calendar constraints', () => {
  it('disables dates outside min/max', () => {
    render(
      <Calendar
        defaultValue={JUNE_10}
        minDate={new Date(2026, 5, 5)}
        maxDate={new Date(2026, 5, 20)}
      />,
    );
    // '3' / '25' can appear twice (outside-month cells) — all are out of range.
    for (const el of screen.getAllByText('3')) {
      expect(el.closest('button')).toHaveAttribute('aria-disabled', 'true');
    }
    for (const el of screen.getAllByText('25')) {
      expect(el.closest('button')).toHaveAttribute('aria-disabled', 'true');
    }
  });

  it('does not commit a disabled date', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <Calendar
        defaultValue={JUNE_10}
        isDateDisabled={(d) => d.getDate() === 15}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByText('15'));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('starts the week on Monday with weekStartsOn=1', () => {
    render(<Calendar defaultValue={JUNE_10} weekStartsOn={1} />);
    const headers = screen.getAllByRole('columnheader');
    expect(headers[0]).toHaveAccessibleName(/mon/i);
  });

  it('supports keyboard navigation and selection', async () => {
    const onValueChange = vi.fn();
    const { user } = render(<Calendar defaultValue={JUNE_10} onValueChange={onValueChange} />);
    const grid = screen.getByRole('grid');
    const selected = screen.getByRole('gridcell', { selected: true });
    selected.focus();
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect((onValueChange.mock.lastCall?.[0] as Date).getDate()).toBe(11);
    expect(grid).toBeInTheDocument();
  });

  it('mirrors ArrowLeft and ArrowRight in RTL', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <div dir="rtl">
        <Calendar defaultValue={JUNE_10} onValueChange={onValueChange} />
      </div>,
    );
    screen.getByRole('gridcell', { selected: true }).focus();
    await user.keyboard('{ArrowLeft}{Enter}');
    expect((onValueChange.mock.lastCall?.[0] as Date).getDate()).toBe(11);
  });

  it('Home and End respect weekStartsOn', async () => {
    // 2026-06-14 is a Sunday.
    const { user } = render(<Calendar defaultValue={new Date(2026, 5, 14)} weekStartsOn={1} />);
    const cell = screen.getByRole('gridcell', { selected: true });
    cell.focus();
    await user.keyboard('{Home}');
    expect(document.activeElement).toHaveAccessibleName(/June 8, 2026/);
    await user.keyboard('{End}');
    expect(document.activeElement).toHaveAccessibleName(/June 14, 2026/);
  });

  it('addMonths clamps to the last day of the target month', () => {
    const next = addMonths(new Date(2026, 0, 31), 1);
    expect([next.getMonth(), next.getDate()]).toEqual([1, 28]);
  });

  it('keeps a focusable day after changing month', async () => {
    const { user } = render(<Calendar defaultValue={new Date(2026, 0, 31)} />);
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    const tabbable = screen.getAllByRole('gridcell').filter((c) => c.tabIndex === 0);
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]).toHaveAccessibleName(/February 28, 2026/);
  });

  it('disables the month buttons at minDate and maxDate', () => {
    render(
      <Calendar
        defaultValue={JUNE_10}
        minDate={new Date(2026, 5, 1)}
        maxDate={new Date(2026, 5, 30)}
      />,
    );
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  });

  it('shows the month of a controlled value that moves to another month', () => {
    const { rerender } = render(<Calendar value={JUNE_10} />);
    rerender(<Calendar value={new Date(2026, 8, 3)} />);
    const selected = screen.getByRole('gridcell', { selected: true });
    expect(selected).toHaveAccessibleName(/September 3, 2026/);
    expect(selected.tabIndex).toBe(0);
  });

  it('starts focus on an enabled day when the initial day is disabled', () => {
    render(<Calendar defaultValue={null} minDate={new Date(Date.now() + 10 * 86_400_000)} />);
    const tabbable = screen.getAllByRole('gridcell').filter((c) => c.tabIndex === 0);
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]).not.toBeDisabled();
  });
});
