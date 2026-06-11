import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Tooltip } from './tooltip';

describe('Tooltip SSR benchmark', () => {
  bench('render tooltip trigger (closed) to HTML', () => {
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
  });
});
