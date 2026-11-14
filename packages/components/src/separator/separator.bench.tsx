import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Separator } from './separator';

describe('Separator SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render horizontal separator to HTML', () => {
        renderToStaticMarkup(<Separator orientation="horizontal" />);
      }),
      bench('render vertical separator to HTML', () => {
        renderToStaticMarkup(<Separator orientation="vertical" />);
      }),
    );
  });
});
