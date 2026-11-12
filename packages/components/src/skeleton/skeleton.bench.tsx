import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Skeleton } from './skeleton';

describe('Skeleton SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render text skeleton', () => {
        renderToStaticMarkup(<Skeleton variant="text" />);
      }),
      bench('render circular skeleton with explicit dimensions', () => {
        renderToStaticMarkup(<Skeleton variant="circular" width={40} height={40} />);
      }),
      bench('render all variants', () => {
        const variants = ['text', 'circular', 'rectangular', 'rounded'] as const;
        for (const variant of variants) {
          renderToStaticMarkup(<Skeleton variant={variant} />);
        }
      }),
    );
  });
});
