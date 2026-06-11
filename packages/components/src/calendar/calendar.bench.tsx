import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Calendar } from './calendar';

describe('Calendar SSR benchmark', () => {
  bench('render month grid to HTML', () => {
    renderToStaticMarkup(<Calendar defaultValue={new Date(2026, 5, 10)} />);
  });
});
