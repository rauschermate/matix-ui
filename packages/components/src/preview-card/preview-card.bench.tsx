import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PreviewCard } from './preview-card';

describe('PreviewCard SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render a preview card trigger (closed) to HTML', () => {
      renderToStaticMarkup(
        <PreviewCard.Root>
          <PreviewCard.Trigger href="https://en.wikipedia.org/wiki/Gulf_Stream">
            Gulf Stream
          </PreviewCard.Trigger>
          <PreviewCard.Portal>
            <PreviewCard.Positioner>
              <PreviewCard.Popup>A warm ocean current.</PreviewCard.Popup>
            </PreviewCard.Positioner>
          </PreviewCard.Portal>
        </PreviewCard.Root>,
      );
    }).run();
  });
});
