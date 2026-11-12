import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Toggle } from './toggle';

describe('Toggle SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render default toggle to HTML', () => {
        renderToStaticMarkup(<Toggle aria-label="Bold">B</Toggle>);
      }),
      bench('render all sizes', () => {
        const sizes = ['sm', 'md', 'lg'] as const;
        for (const size of sizes) {
          renderToStaticMarkup(
            <Toggle size={size} aria-label="Toggle">
              T
            </Toggle>,
          );
        }
      }),
    );
  });
});
