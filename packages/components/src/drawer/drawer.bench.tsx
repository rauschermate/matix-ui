import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Drawer } from './drawer';

describe('Drawer SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render closed drawer to HTML', () => {
      renderToStaticMarkup(
        <Drawer.Root>
          <Drawer.Trigger>Open</Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Popup side="right">
              <Drawer.Title>Title</Drawer.Title>
            </Drawer.Popup>
          </Drawer.Portal>
        </Drawer.Root>,
      );
    }).run();
  });
});
