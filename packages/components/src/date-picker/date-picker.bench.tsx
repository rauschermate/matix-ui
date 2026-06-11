import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DatePicker } from './date-picker';

describe('DatePicker SSR benchmark', () => {
  bench('render closed date picker to HTML', () => {
    renderToStaticMarkup(<DatePicker aria-label="Due date" />);
  });
});
