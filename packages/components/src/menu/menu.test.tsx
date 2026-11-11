import { describe, it, expect } from 'vitest';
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
});
