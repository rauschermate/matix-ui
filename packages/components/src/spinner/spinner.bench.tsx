import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Spinner } from './spinner';

describe('Spinner SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render default md spinner', () => {
        renderToStaticMarkup(<Spinner />);
      }),
      bench('render all sizes', () => {
        const sizes = ['sm', 'md', 'lg', 'xl'] as const;
        for (const size of sizes) {
          renderToStaticMarkup(<Spinner size={size} />);
        }
      }),
    );
  });
});
