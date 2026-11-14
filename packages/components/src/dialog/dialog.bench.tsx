import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Dialog } from './dialog';

describe('Dialog SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render dialog trigger (closed state) to HTML', () => {
      renderToStaticMarkup(
        <Dialog.Root>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Popup>
              <Dialog.Title>Title</Dialog.Title>
              <Dialog.Description>Description</Dialog.Description>
              <Dialog.Close>Close</Dialog.Close>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>,
      );
    }).run();
  });
});
