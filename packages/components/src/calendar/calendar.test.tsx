import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { Calendar } from './calendar';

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
});
