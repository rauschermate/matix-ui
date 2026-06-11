import { renderToString } from 'react-dom/server';
import { bench, describe } from 'vitest';
import { ToastProvider } from './toast';

describe('ToastProvider SSR benchmark', () => {
  bench('renders empty ToastProvider', () => {
    renderToString(
      <ToastProvider>
        <div>App content</div>
      </ToastProvider>,
    );
  });
});
