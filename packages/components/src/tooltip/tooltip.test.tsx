import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { Tooltip } from './tooltip';

function BasicTooltip() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>Hover me</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner>
          <Tooltip.Popup>Tooltip content</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

describe('Tooltip', () => {
  it('renders trigger without crashing', () => {
    render(<BasicTooltip />);
    expect(screen.getByRole('button', { name: 'Hover me' })).toBeDefined();
  });

  it('tooltip is not visible initially', () => {
    render(<BasicTooltip />);
    expect(screen.queryByText('Tooltip content')).toBeNull();
  });

  it('shows tooltip on hover', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip.Root>
        <Tooltip.Trigger delay={0}>Hover me</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner>
            <Tooltip.Popup>Tooltip content</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>,
    );
    await user.hover(screen.getByRole('button', { name: 'Hover me' }));
    await waitFor(() => {
      expect(screen.getByText('Tooltip content')).toBeDefined();
    });
  });

  it('has no accessibility violations when closed', async () => {
    const { container } = render(<BasicTooltip />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows tooltip on focus', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip.Root>
        <Tooltip.Trigger delay={0}>Focus me</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner>
            <Tooltip.Popup>Focus tooltip</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>,
    );
    await user.tab();
    await waitFor(() => {
      expect(screen.getByText('Focus tooltip')).toBeDefined();
    });
  });

  it('opens the next tooltip in a provider at once', async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Tooltip.Provider>
        {['First', 'Second'].map((name) => (
          <Tooltip.Root key={name}>
            <Tooltip.Trigger delay={600}>{name}</Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Positioner>
                <Tooltip.Popup>{`${name} tip`}</Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>
        ))}
      </Tooltip.Provider>,
    );
    await user.hover(screen.getByRole('button', { name: 'First' }));
    await waitFor(() => expect(screen.getByText('First tip')).toBeDefined(), { timeout: 2000 });
    await user.hover(screen.getByRole('button', { name: 'Second' }));
    await waitFor(() => expect(screen.getByText('Second tip')).toBeDefined(), { timeout: 200 });
    expect(screen.getByText('Second tip').closest('[data-instant]')).not.toBeNull();
  });
});
