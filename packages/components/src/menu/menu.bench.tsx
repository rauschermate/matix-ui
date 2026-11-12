import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Menu } from './menu';

describe('Menu SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render menu trigger (closed) to HTML', () => {
      renderToStaticMarkup(
        <Menu.Root>
          <Menu.Trigger>Open Menu</Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner>
              <Menu.Popup>
                <Menu.Item>Edit</Menu.Item>
                <Menu.Item>Copy</Menu.Item>
                <Menu.Separator />
                <Menu.Item destructive>Delete</Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>,
      );
    }).run();
  });
});
