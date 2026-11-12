import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DateRangePicker } from './date-range-picker';

describe('DateRangePicker SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render closed date range picker to HTML', () => {
      renderToStaticMarkup(<DateRangePicker aria-label="Range" />);
    }).run();
  });
});
