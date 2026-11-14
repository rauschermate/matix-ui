import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Calendar } from './calendar';

describe('Calendar SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render month grid to HTML', () => {
      renderToStaticMarkup(<Calendar defaultValue={new Date(2026, 5, 10)} />);
    }).run();
  });
});
