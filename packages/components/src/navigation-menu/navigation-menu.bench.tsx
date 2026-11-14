import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NavigationMenu } from './navigation-menu';

describe('NavigationMenu SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render closed navigation menu to HTML', () => {
      renderToStaticMarkup(
        <NavigationMenu.Root>
          <NavigationMenu.List>
            <NavigationMenu.Item>
              <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
              <NavigationMenu.Content>
                <NavigationMenu.Link href="/one">Item one</NavigationMenu.Link>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          </NavigationMenu.List>
        </NavigationMenu.Root>,
      );
    }).run();
  });
});
