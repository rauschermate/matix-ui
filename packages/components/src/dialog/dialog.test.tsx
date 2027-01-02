import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { Dialog } from './dialog';
import { Button } from '../button';
import { rulesFor, stylexRules } from '../test-stylex';

function BasicDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Open Dialog</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup>
          <Dialog.Title>Dialog Title</Dialog.Title>
          <Dialog.Description>Dialog description text.</Dialog.Description>
          <Dialog.Close>Close</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

describe('Dialog', () => {
  it('renders trigger without crashing', () => {
    render(<BasicDialog />);
    expect(screen.getByRole('button', { name: 'Open Dialog' })).toBeDefined();
  });

  it('dialog is not visible initially', () => {
    render(<BasicDialog />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens on trigger click', async () => {
    const user = userEvent.setup();
    render(<BasicDialog />);
    await user.click(screen.getByRole('button', { name: 'Open Dialog' }));
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeDefined();
    });
  });

  it('has no accessibility violations when open', async () => {
    const user = userEvent.setup();
    const { container } = render(<BasicDialog />);
    await user.click(screen.getByRole('button', { name: 'Open Dialog' }));
    await waitFor(() => screen.getByRole('dialog'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('closes when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<BasicDialog />);
    await user.click(screen.getByRole('button', { name: 'Open Dialog' }));
    await waitFor(() => screen.getByRole('dialog'));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('closes on Escape key press', async () => {
    const user = userEvent.setup();
    render(<BasicDialog />);
    await user.click(screen.getByRole('button', { name: 'Open Dialog' }));
    await waitFor(() => screen.getByRole('dialog'));
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('renders title and description when open', async () => {
    const user = userEvent.setup();
    render(<BasicDialog />);
    await user.click(screen.getByRole('button', { name: 'Open Dialog' }));
    await waitFor(() => {
      expect(screen.getByText('Dialog Title')).toBeDefined();
      expect(screen.getByText('Dialog description text.')).toBeDefined();
    });
  });

  it('has accessible closed state', async () => {
    const { container } = render(<BasicDialog />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('centres the popup with `translate`, which the enter animation cannot replace', async () => {
    const rules = await stylexRules(require.resolve('./dialog.styles.ts'));
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Portal>
          <Dialog.Backdrop data-testid="backdrop" />
          <Dialog.Popup>
            <Dialog.Title>Title</Dialog.Title>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>,
    );
    const popup = rulesFor(screen.getByRole('dialog'), rules);
    expect(popup).toContain('translate:-50% -50%');
    expect(popup).not.toMatch(/[{;]transform:/);
    const backdrop = rulesFor(screen.getByTestId('backdrop'), rules);
    expect(backdrop).toContain('backdrop-filter:var(--mtx-overlay-backdrop-filter,none)');
  });

  it('keeps a margin to the viewport edges on a narrow screen', async () => {
    const rules = await stylexRules(require.resolve('./dialog.styles.ts'));
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Portal>
          <Dialog.Popup>
            <Dialog.Title>Title</Dialog.Title>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>,
    );
    const popup = rulesFor(screen.getByRole('dialog'), rules);
    expect(popup).toMatch(/width:calc\(100% - 2 \* var\(--[\w-]+\)\)/);
    expect(popup).toContain('max-width:480px');
  });

  it('keeps the corner X styles on a Close without `render`', async () => {
    const rules = await stylexRules(require.resolve('../_utils/close-button.styles.ts'));
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Portal>
          <Dialog.Popup>
            <Dialog.Title>Title</Dialog.Title>
            <Dialog.Close />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>,
    );
    const close = screen.getByRole('button', { name: 'Close dialog' });
    expect(rulesFor(close, rules)).toContain('position:absolute');
    // Without a CSS reset, the UA button padding would shrink the 28px icon box.
    expect(rulesFor(close, rules)).toMatch(/\{padding:0(px)?\}/);
  });

  it('renders a footer Close through `render` without the corner X styles', async () => {
    const rules = await stylexRules(require.resolve('../_utils/close-button.styles.ts'));
    const user = userEvent.setup();
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Portal>
          <Dialog.Popup>
            <Dialog.Title>Title</Dialog.Title>
            <Dialog.Close render={<Button variant="outline" />}>Cancel</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>,
    );
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    expect(rulesFor(cancel, rules)).not.toContain('position:absolute');
    expect(rulesFor(cancel, rules)).not.toContain('width:28px');
    await user.click(cancel);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
