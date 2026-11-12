import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DatePicker } from './date-picker';

describe('DatePicker SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render closed date picker to HTML', () => {
      renderToStaticMarkup(<DatePicker aria-label="Due date" />);
    }).run();
  });
});
