import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Tooltip } from './tooltip';

describe('Tooltip SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render tooltip trigger (closed) to HTML', () => {
      renderToStaticMarkup(
        <Tooltip.Root>
          <Tooltip.Trigger>
            <button type="button">Hover me</button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner>
              <Tooltip.Popup>Tooltip content</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>,
      );
    }).run();
  });
});
