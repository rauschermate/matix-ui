import { render, screen, runAxe } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { DateRangePicker } from './date-range-picker';

describe('DateRangePicker', () => {
  it('renders trigger with placeholder', () => {
    render(<DateRangePicker aria-label="Date range" placeholder="Pick dates" />);
    expect(screen.getByRole('button', { name: 'Date range' })).toBeInTheDocument();
    expect(screen.getByText('Pick dates')).toBeInTheDocument();
  });

  it('opens a range calendar on click', async () => {
    const { user } = render(<DateRangePicker aria-label="Date range" />);
    await user.click(screen.getByRole('button', { name: 'Date range' }));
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
    await user.click(screen.getByRole('button', { name: 'Date range' }));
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
    await user.click(screen.getByRole('button', { name: 'Date range' }));
    await screen.findByRole('grid');
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
