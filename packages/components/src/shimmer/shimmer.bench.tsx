import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Shimmer } from './shimmer';

describe('Shimmer SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render shimmer to HTML', () => {
        renderToStaticMarkup(<Shimmer>Thinking</Shimmer>);
      }),
      bench('render shimmer with a duration to HTML', () => {
        renderToStaticMarkup(
          <Shimmer duration={1500} once>
            Searching the web
          </Shimmer>,
        );
      }),
    );
  });
});
