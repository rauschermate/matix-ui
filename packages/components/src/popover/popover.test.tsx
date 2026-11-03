import { describe, it, expect } from 'vitest';
import { render, screen, waitFor, runAxe } from '../test-utils';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { Popover } from './popover';

function BasicPopover() {
  return (
    <Popover.Root>
      <Popover.Trigger>Open Popover</Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner>
          <Popover.Popup>
            <Popover.Title>Popover Title</Popover.Title>
            <Popover.Description>Popover content goes here.</Popover.Description>
            <Popover.Close>Close</Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

describe('Popover', () => {
  it('renders trigger without crashing', () => {
    render(<BasicPopover />);
    expect(screen.getByRole('button', { name: 'Open Popover' })).toBeDefined();
  });

  it('popover is not visible initially', () => {
    render(<BasicPopover />);
    expect(screen.queryByText('Popover Title')).toBeNull();
  });

  it('opens on trigger click', async () => {
    const user = userEvent.setup();
    render(<BasicPopover />);
    await user.click(screen.getByRole('button', { name: 'Open Popover' }));
    await waitFor(() => {
      expect(screen.getByText('Popover Title')).toBeDefined();
    });
  });

  it('has no accessibility violations when open', async () => {
    const user = userEvent.setup();
    const { container } = render(<BasicPopover />);
    await user.click(screen.getByRole('button', { name: 'Open Popover' }));
    await waitFor(() => screen.getByText('Popover Title'));
    expect(await runAxe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations when closed', async () => {
    const { container } = render(<BasicPopover />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('closes when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<BasicPopover />);
    await user.click(screen.getByRole('button', { name: 'Open Popover' }));
    await waitFor(() => screen.getByText('Popover Title'));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByText('Popover Title')).toBeNull();
    });
  });

  it('closes on Escape key', async () => {
    const user = userEvent.setup();
    render(<BasicPopover />);
    await user.click(screen.getByRole('button', { name: 'Open Popover' }));
    await waitFor(() => screen.getByText('Popover Title'));
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByText('Popover Title')).toBeNull();
    });
  });

  it('draws an arrow tip when arrow is set', async () => {
    const user = userEvent.setup();
    render(
      <Popover.Root>
        <Popover.Trigger>Open Popover</Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner>
            <Popover.Popup arrow>
              <Popover.Title>Title</Popover.Title>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Open Popover' }));
    const dialog = await screen.findByRole('dialog');
    const arrow = dialog.querySelector('[aria-hidden="true"]');
    expect(arrow).not.toBeNull();
    expect(arrow!.querySelector('span')).not.toBeNull();
  });

  it('leaves a render element to style itself', async () => {
    const user = userEvent.setup();
    render(
      <Popover.Root>
        <Popover.Trigger>Open Popover</Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner>
            <Popover.Popup>
              <Popover.Close aria-label="Dismiss">x</Popover.Close>
              <Popover.Close render={<button className="own-button" />}>Save</Popover.Close>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Open Popover' }));
    const corner = await screen.findByRole('button', { name: 'Dismiss' });
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save.classList.contains('own-button')).toBe(true);
    for (const cls of corner.classList) {
      expect(save.classList.contains(cls)).toBe(false);
    }
  });
});
