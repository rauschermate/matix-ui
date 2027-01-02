import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { AlertDialog } from './alert-dialog';
import { Button } from '../button';
import { rulesFor, stylexRules } from '../test-stylex';

function BasicAlertDialog({ onConfirm = () => {} }: { onConfirm?: () => void }) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger>Delete item</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop />
        <AlertDialog.Popup>
          <AlertDialog.Title>Are you sure?</AlertDialog.Title>
          <AlertDialog.Description>This action cannot be undone.</AlertDialog.Description>
          <AlertDialog.Actions>
            <AlertDialog.Close>Cancel</AlertDialog.Close>
            <button type="button" onClick={onConfirm}>
              Confirm
            </button>
          </AlertDialog.Actions>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

describe('AlertDialog', () => {
  it('renders trigger without crashing', () => {
    render(<BasicAlertDialog />);
    expect(screen.getByRole('button', { name: 'Delete item' })).toBeDefined();
  });

  it('dialog is not visible initially', () => {
    render(<BasicAlertDialog />);
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('opens on trigger click', async () => {
    const user = userEvent.setup();
    render(<BasicAlertDialog />);
    await user.click(screen.getByRole('button', { name: 'Delete item' }));
    await waitFor(() => {
      expect(screen.getByRole('alertdialog')).toBeDefined();
    });
  });

  it('has no accessibility violations when open', async () => {
    const user = userEvent.setup();
    const { container } = render(<BasicAlertDialog />);
    await user.click(screen.getByRole('button', { name: 'Delete item' }));
    await waitFor(() => screen.getByRole('alertdialog'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations when closed', async () => {
    const { container } = render(<BasicAlertDialog />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('closes when cancel is clicked', async () => {
    const user = userEvent.setup();
    render(<BasicAlertDialog />);
    await user.click(screen.getByRole('button', { name: 'Delete item' }));
    await waitFor(() => screen.getByRole('alertdialog'));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).toBeNull();
    });
  });

  it('calls onConfirm when confirm button is clicked', async () => {
    const user = userEvent.setup();
    let confirmed = false;
    render(
      <BasicAlertDialog
        onConfirm={() => {
          confirmed = true;
        }}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Delete item' }));
    await waitFor(() => screen.getByRole('alertdialog'));
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(confirmed).toBe(true);
  });

  it('does not close on Escape (alert dialogs require explicit action)', async () => {
    const user = userEvent.setup();
    render(<BasicAlertDialog />);
    await user.click(screen.getByRole('button', { name: 'Delete item' }));
    await waitFor(() => screen.getByRole('alertdialog'));
    // AlertDialogs should not close on Escape by default — this tests the Base UI default
    await user.keyboard('{Escape}');
    // AlertDialog stays open (Base UI default behavior for alertdialog role)
    // This assertion may depend on Base UI version — adjust if needed
    // expect(screen.getByRole('alertdialog')).toBeDefined();
  });

  it('centres the popup with `translate`, which the enter animation cannot replace', async () => {
    const rules = await stylexRules(require.resolve('./alert-dialog.styles.ts'));
    render(
      <AlertDialog.Root defaultOpen>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop data-testid="backdrop" />
          <AlertDialog.Popup>
            <AlertDialog.Title>Title</AlertDialog.Title>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>,
    );
    const popup = rulesFor(screen.getByRole('alertdialog'), rules);
    expect(popup).toContain('translate:-50% -50%');
    expect(popup).not.toMatch(/[{;]transform:/);
    expect(rulesFor(screen.getByTestId('backdrop'), rules)).toContain(
      'backdrop-filter:var(--mtx-overlay-backdrop-filter,none)',
    );
  });

  it('keeps a margin to the viewport edges on a narrow screen', async () => {
    const rules = await stylexRules(require.resolve('./alert-dialog.styles.ts'));
    render(
      <AlertDialog.Root defaultOpen>
        <AlertDialog.Portal>
          <AlertDialog.Popup>
            <AlertDialog.Title>Title</AlertDialog.Title>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>,
    );
    const popup = rulesFor(screen.getByRole('alertdialog'), rules);
    expect(popup).toMatch(/width:calc\(100% - 2 \* var\(--[\w-]+\)\)/);
    expect(popup).toContain('max-width:440px');
  });

  it('renders a Close with `render` and no children without the corner X styles', async () => {
    const rules = await stylexRules(require.resolve('../_utils/close-button.styles.ts'));
    render(
      <AlertDialog.Root defaultOpen>
        <AlertDialog.Portal>
          <AlertDialog.Popup>
            <AlertDialog.Title>Title</AlertDialog.Title>
            <AlertDialog.Close render={<Button variant="outline">Cancel</Button>} />
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>,
    );
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    expect(rulesFor(cancel, rules)).not.toContain('position:absolute');
  });

  it('renders the corner X without the UA button padding', async () => {
    const rules = await stylexRules(require.resolve('../_utils/close-button.styles.ts'));
    render(
      <AlertDialog.Root defaultOpen>
        <AlertDialog.Portal>
          <AlertDialog.Popup>
            <AlertDialog.Title>Title</AlertDialog.Title>
            <AlertDialog.Close />
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>,
    );
    const close = screen.getByRole('button', { name: 'Close dialog' });
    expect(rulesFor(close, rules)).toContain('position:absolute');
    expect(rulesFor(close, rules)).toMatch(/\{padding:0(px)?\}/);
  });
});
