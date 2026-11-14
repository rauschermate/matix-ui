import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Popover } from './popover';

describe('Popover SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render popover trigger (closed) to HTML', () => {
      renderToStaticMarkup(
        <Popover.Root>
          <Popover.Trigger>Open</Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner>
              <Popover.Popup>
                <Popover.Title>Title</Popover.Title>
                <Popover.Description>Content</Popover.Description>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>,
      );
    }).run();
  });
});
