import { render, screen } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect } from 'vitest';
import { NavigationMenu } from './navigation-menu';

function BasicNav() {
  return (
    <NavigationMenu.Root>
      <NavigationMenu.List>
        <NavigationMenu.Item>
          <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <NavigationMenu.Link href="/one">Item one</NavigationMenu.Link>
            <NavigationMenu.Link href="/two">Item two</NavigationMenu.Link>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <NavigationMenu.Link href="/pricing">Pricing</NavigationMenu.Link>
        </NavigationMenu.Item>
      </NavigationMenu.List>
      <NavigationMenu.Portal>
        <NavigationMenu.Positioner>
          <NavigationMenu.Popup>
            <NavigationMenu.Viewport />
          </NavigationMenu.Popup>
        </NavigationMenu.Positioner>
      </NavigationMenu.Portal>
    </NavigationMenu.Root>
  );
}

describe('NavigationMenu', () => {
  it('renders triggers and standalone links', () => {
    render(<BasicNav />);
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pricing' })).toBeInTheDocument();
  });

  it('shows content when a trigger is activated', async () => {
    const { user } = render(<BasicNav />);
    await user.click(screen.getByText('Products'));
    expect(await screen.findByText('Item one')).toBeInTheDocument();
  });

  it('passes axe accessibility audit when closed', async () => {
    const { container } = render(<BasicNav />);
    // Base UI rc renders aria-orientation on the list element, which axe
    // rejects (aria-allowed-attr). Upstream issue — exclude only that rule.
    const results = await axe(container, {
      rules: { 'aria-allowed-attr': { enabled: false } },
    });
    expect(results).toHaveNoViolations();
  });
});
