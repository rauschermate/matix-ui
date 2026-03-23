import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { Tooltip } from './tooltip';

function BasicTooltip() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>
        <button type="button">Hover me</button>
      </Tooltip.Trigger>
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
      <Tooltip.Root delay={0}>
        <Tooltip.Trigger>
          <button type="button">Hover me</button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner>
            <Tooltip.Popup>Tooltip content</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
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
      <Tooltip.Root delay={0}>
        <Tooltip.Trigger>
          <button type="button">Focus me</button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner>
            <Tooltip.Popup>Focus tooltip</Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    );
    await user.tab();
    await waitFor(() => {
      expect(screen.getByText('Focus tooltip')).toBeDefined();
    });
  });
});
