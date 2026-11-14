import { render, screen, waitFor, runAxe } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { DatePicker } from './date-picker';

describe('DatePicker', () => {
  it('renders trigger with placeholder', () => {
    render(<DatePicker aria-label="Due date" placeholder="Pick a date" />);
    expect(screen.getByRole('button', { name: /^Due date/ })).toBeInTheDocument();
    expect(screen.getByText('Pick a date')).toBeInTheDocument();
  });

  it('keeps the selected value in the accessible name', () => {
    render(<DatePicker aria-label="Due date" defaultValue={new Date(2026, 5, 10)} />);
    expect(screen.getByRole('button', { name: 'Due date, Jun 10, 2026' })).toBeInTheDocument();
  });

  it('names the popup and focuses the selected day', async () => {
    const { user } = render(
      <DatePicker aria-label="Due date" defaultValue={new Date(2026, 5, 10)} />,
    );
    await user.click(screen.getByRole('button', { name: /^Due date/ }));
    expect(await screen.findByRole('dialog', { name: 'Due date' })).toBeInTheDocument();
    await waitFor(() =>
      expect(document.activeElement).toHaveAttribute(
        'aria-label',
        expect.stringContaining('June 10'),
      ),
    );
  });

  it('opens a calendar on click', async () => {
    const { user } = render(<DatePicker aria-label="Due date" />);
    await user.click(screen.getByRole('button', { name: /^Due date/ }));
    expect(await screen.findByRole('grid')).toBeInTheDocument();
  });

  it('selects a date and closes', async () => {
    const onValueChange = vi.fn();
    const { user } = render(
      <DatePicker
        aria-label="Due date"
        defaultValue={new Date(2026, 5, 10)}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: /^Due date/ }));
    await screen.findByRole('grid');
    await user.click(screen.getByText('15'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    });
  });

  it('passes axe accessibility audit when closed', async () => {
    const { container } = render(<DatePicker aria-label="Due date" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations when open', async () => {
    const { container, user } = render(<DatePicker aria-label="Due date" />);
    await user.click(screen.getByRole('button', { name: /^Due date/ }));
    await screen.findByRole('grid');
    expect(await runAxe(container)).toHaveNoViolations();
  });
});
