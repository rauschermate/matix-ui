import { render, screen, waitFor, runAxe } from '../test-utils';
import { describe, it, expect } from 'vitest';
import { Drawer } from './drawer';
import { Button } from '../button';
import { rulesFor, stylexRules } from '../test-stylex';

function BasicDrawer() {
  return (
    <Drawer.Root>
      <Drawer.Trigger>Open drawer</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop />
        <Drawer.Popup side="right">
          <Drawer.Title>Drawer title</Drawer.Title>
          <Drawer.Description>Drawer description</Drawer.Description>
          <Drawer.Close>Close</Drawer.Close>
        </Drawer.Popup>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

describe('Drawer', () => {
  it('renders trigger and stays closed initially', () => {
    render(<BasicDrawer />);
    expect(screen.getByRole('button', { name: 'Open drawer' })).toBeInTheDocument();
    expect(screen.queryByText('Drawer title')).not.toBeInTheDocument();
  });

  it('opens on trigger click', async () => {
    const { user } = render(<BasicDrawer />);
    await user.click(screen.getByRole('button', { name: 'Open drawer' }));
    expect(await screen.findByText('Drawer title')).toBeInTheDocument();
    expect(screen.getByText('Drawer description')).toBeInTheDocument();
  });

  it('closes via the close button', async () => {
    const { user } = render(<BasicDrawer />);
    await user.click(screen.getByRole('button', { name: 'Open drawer' }));
    await user.click(await screen.findByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByText('Drawer title')).not.toBeInTheDocument();
    });
  });

  it('has no accessibility violations when open', async () => {
    const { container, user } = render(<BasicDrawer />);
    await user.click(screen.getByRole('button', { name: 'Open drawer' }));
    await waitFor(() => screen.getByText('Drawer title'));
    expect(await runAxe(container)).toHaveNoViolations();
  });
});

describe('Drawer sides', () => {
  for (const side of ['left', 'right', 'top', 'bottom'] as const) {
    it(`renders from the ${side}`, async () => {
      const { user } = render(
        <Drawer.Root>
          <Drawer.Trigger>Open {side}</Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Popup side={side}>
              <Drawer.Title>{side} drawer</Drawer.Title>
            </Drawer.Popup>
          </Drawer.Portal>
        </Drawer.Root>,
      );
      await user.click(screen.getByRole('button', { name: `Open ${side}` }));
      expect(await screen.findByText(`${side} drawer`)).toBeInTheDocument();
    });
  }

  it('keeps the corner X styles on a Close without `render`', async () => {
    const rules = await stylexRules(require.resolve('../_utils/close-button.styles.ts'));
    render(
      <Drawer.Root defaultOpen>
        <Drawer.Portal>
          <Drawer.Popup>
            <Drawer.Title>Title</Drawer.Title>
            <Drawer.Close />
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>,
    );
    const close = screen.getByRole('button', { name: 'Close drawer' });
    expect(rulesFor(close, rules)).toContain('position:absolute');
  });

  it('renders a footer Close through `render` without the corner X styles', async () => {
    const rules = await stylexRules(require.resolve('../_utils/close-button.styles.ts'));
    const { user } = render(
      <Drawer.Root defaultOpen>
        <Drawer.Portal>
          <Drawer.Popup>
            <Drawer.Title>Title</Drawer.Title>
            <Drawer.Close render={<Button variant="outline" />}>Done</Drawer.Close>
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>,
    );
    const done = screen.getByRole('button', { name: 'Done' });
    expect(rulesFor(done, rules)).not.toContain('position:absolute');
    await user.click(done);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('blurs the backdrop through the --mtx-overlay-backdrop-filter hook', async () => {
    const rules = await stylexRules(require.resolve('./drawer.styles.ts'));
    render(
      <Drawer.Root defaultOpen>
        <Drawer.Portal>
          <Drawer.Backdrop data-testid="backdrop" />
          <Drawer.Popup>
            <Drawer.Title>Title</Drawer.Title>
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>,
    );
    expect(rulesFor(screen.getByTestId('backdrop'), rules)).toContain(
      'backdrop-filter:var(--mtx-overlay-backdrop-filter,none)',
    );
  });
});
