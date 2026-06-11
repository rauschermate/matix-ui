import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DateRangePicker } from './date-range-picker';

describe('DateRangePicker SSR benchmark', () => {
  bench('render closed date range picker to HTML', () => {
    renderToStaticMarkup(<DateRangePicker aria-label="Range" />);
  });
});
