import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { ToastProvider } from './toast';

describe('ToastProvider SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('renders empty ToastProvider', () => {
      renderToString(
        <ToastProvider>
          <div>App content</div>
        </ToastProvider>,
      );
    }).run();
  });
});
