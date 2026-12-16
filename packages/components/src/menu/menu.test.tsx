import { describe, it, expect } from 'vitest';
import type { ReactNode } from 'react';
import { render, screen, waitFor, runAxe } from '../test-utils';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import { Menu } from './menu';
import { rulesFor, stylexRules } from '../test-stylex';

function BasicMenu({ onSelect = () => {} }: { onSelect?: (value: string) => void }) {
  return (
    <Menu.Root>
      <Menu.Trigger>Open Menu</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <Menu.Item onClick={() => onSelect('edit')}>Edit</Menu.Item>
            <Menu.Item onClick={() => onSelect('copy')}>Copy</Menu.Item>
            <Menu.Separator />
            <Menu.Item destructive onClick={() => onSelect('delete')}>
              Delete
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

describe('Menu', () => {
  it('renders trigger without crashing', () => {
    render(<BasicMenu />);
    expect(screen.getByRole('button', { name: 'Open Menu' })).toBeDefined();
  });

  it('menu is not visible initially', () => {
    render(<BasicMenu />);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('opens on trigger click', async () => {
    const user = userEvent.setup();
    render(<BasicMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    await waitFor(() => {
      expect(screen.getByRole('menu')).toBeDefined();
    });
  });

  it('has no accessibility violations when open', async () => {
    const user = userEvent.setup();
    const { container } = render(<BasicMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    await waitFor(() => screen.getByRole('menu'));
    expect(await runAxe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations when closed', async () => {
    const { container } = render(<BasicMenu />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('closes on Escape key', async () => {
    const user = userEvent.setup();
    render(<BasicMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    await waitFor(() => screen.getByRole('menu'));
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('menu')).toBeNull();
    });
  });

  it('calls onSelect when item is clicked', async () => {
    const user = userEvent.setup();
    let selected = '';
    render(
      <BasicMenu
        onSelect={(v) => {
          selected = v;
        }}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    await waitFor(() => screen.getByRole('menu'));
    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(selected).toBe('edit');
  });

  it('supports keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<BasicMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    await waitFor(() => screen.getByRole('menu'));
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{ArrowDown}');
    // Just verify no crash from keyboard navigation
    expect(screen.getByRole('menu')).toBeDefined();
  });

  it('draws a default check in a checkbox item indicator', async () => {
    const user = userEvent.setup();
    render(
      <Menu.Root>
        <Menu.Trigger>Open Menu</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner>
            <Menu.Popup>
              <Menu.CheckboxItem defaultChecked>
                <Menu.CheckboxItemIndicator />
                Grid
              </Menu.CheckboxItem>
              <Menu.CheckboxItem>
                <Menu.CheckboxItemIndicator>
                  <span data-testid="custom" />
                </Menu.CheckboxItemIndicator>
                Rulers
              </Menu.CheckboxItem>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    const grid = await screen.findByRole('menuitemcheckbox', { name: 'Grid' });
    expect(grid.querySelector('svg')).not.toBeNull();
    // Unchecked indicators stay mounted so the labels line up.
    const rulers = screen.getByRole('menuitemcheckbox', { name: 'Rulers' });
    expect(rulers.querySelector('[data-testid="custom"]')).not.toBeNull();
    expect(rulers.querySelector('svg')).toBeNull();
  });

  it('draws a default dot in a radio item indicator', async () => {
    const user = userEvent.setup();
    render(
      <Menu.Root>
        <Menu.Trigger>Open Menu</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner>
            <Menu.Popup>
              <Menu.RadioGroup defaultValue="a">
                <Menu.RadioItem value="a">
                  <Menu.RadioItemIndicator />A
                </Menu.RadioItem>
                <Menu.RadioItem value="b">
                  <Menu.RadioItemIndicator />B
                </Menu.RadioItem>
              </Menu.RadioGroup>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    const a = await screen.findByRole('menuitemradio', { name: 'A' });
    const b = screen.getByRole('menuitemradio', { name: 'B' });
    expect(a.querySelector('[aria-hidden="true"] > span')).not.toBeNull();
    expect(b.querySelector('[aria-hidden="true"] > span')).not.toBeNull();
  });

  it('scrolls a long menu inside the available height', async () => {
    const rules = await stylexRules(require.resolve('./menu.styles.ts'));
    const user = userEvent.setup();
    render(<BasicMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    const menu = await screen.findByRole('menu');
    const css = rulesFor(menu, rules);
    expect(css).toContain('max-height:var(--available-height)');
    expect(css).toContain('overflow-y:auto');
    expect(rulesFor(screen.getByRole('menuitem', { name: 'Edit' }), rules)).toContain(
      'text-decoration:none',
    );
  });

  function SubmenuMenu({ indicator }: { indicator?: ReactNode }) {
    return (
      <Menu.Root>
        <Menu.Trigger>Open Menu</Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner>
            <Menu.Popup>
              <Menu.Item>New file</Menu.Item>
              <Menu.SubmenuRoot>
                <Menu.SubmenuTrigger icons={indicator ? { indicator } : undefined}>
                  Share
                </Menu.SubmenuTrigger>
                <Menu.Portal>
                  <Menu.Positioner>
                    <Menu.Popup>
                      <Menu.Item>Email</Menu.Item>
                      <Menu.Item>Link</Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.SubmenuRoot>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    );
  }

  it('opens a submenu from a submenu trigger', async () => {
    const user = userEvent.setup();
    render(<SubmenuMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    const share = await screen.findByRole('menuitem', { name: 'Share' });
    expect(share.getAttribute('aria-haspopup')).toBe('menu');
    await user.click(share);
    expect(await screen.findByRole('menuitem', { name: 'Email' })).toBeDefined();
    expect(screen.getAllByRole('menu')).toHaveLength(2);
  });

  it('keeps the trigger of an open submenu highlighted', async () => {
    const rules = await stylexRules(require.resolve('./menu.styles.ts'));
    const user = userEvent.setup();
    render(<SubmenuMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    const share = await screen.findByRole('menuitem', { name: 'Share' });
    await user.click(share);
    await screen.findByRole('menuitem', { name: 'Email' });
    expect(rulesFor(share, rules)).toMatch(/^\.[\w-]+\{background-color:var\(/m);
  });

  it('opens a submenu with the arrow key', async () => {
    const user = userEvent.setup();
    render(<SubmenuMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    await screen.findByRole('menu');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');
    expect(await screen.findByRole('menuitem', { name: 'Email' })).toBeDefined();
  });

  it('draws a replaceable chevron at the end of a submenu trigger', async () => {
    const rules = await stylexRules(require.resolve('./menu.styles.ts'));
    const user = userEvent.setup();
    const { unmount } = render(<SubmenuMenu />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    const share = await screen.findByRole('menuitem', { name: 'Share' });
    const icon = share.lastElementChild as HTMLElement;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.querySelector('svg')).not.toBeNull();
    expect(rulesFor(icon, rules)).toContain('margin-inline-start:auto');
    expect(rulesFor(share, rules)).not.toContain('justify-content:space-between');
    unmount();

    render(<SubmenuMenu indicator={<span data-testid="custom" />} />);
    await user.click(screen.getByRole('button', { name: 'Open Menu' }));
    const custom = await screen.findByRole('menuitem', { name: 'Share' });
    expect(custom.querySelector('[data-testid="custom"]')).not.toBeNull();
    expect(custom.querySelector('svg')).toBeNull();
  });
});
