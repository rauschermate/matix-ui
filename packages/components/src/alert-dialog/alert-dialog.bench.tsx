import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AlertDialog } from './alert-dialog';

describe('AlertDialog SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render alert dialog trigger (closed state) to HTML', () => {
      renderToStaticMarkup(
        <AlertDialog.Root>
          <AlertDialog.Trigger>Delete item</AlertDialog.Trigger>
          <AlertDialog.Portal>
            <AlertDialog.Backdrop />
            <AlertDialog.Popup>
              <AlertDialog.Title>Are you sure?</AlertDialog.Title>
              <AlertDialog.Description>This action cannot be undone.</AlertDialog.Description>
              <AlertDialog.Actions>
                <AlertDialog.Close>Cancel</AlertDialog.Close>
              </AlertDialog.Actions>
            </AlertDialog.Popup>
          </AlertDialog.Portal>
        </AlertDialog.Root>,
      );
    }).run();
  });
});
