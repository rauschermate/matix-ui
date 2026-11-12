import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Badge } from './badge';

describe('Badge SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render soft md badge to HTML', () => {
        renderToStaticMarkup(
          <Badge variant="soft" size="md">
            Beta
          </Badge>,
        );
      }),
      bench('render all variants', () => {
        const variants = ['solid', 'outline', 'soft'] as const;
        for (const variant of variants) {
          renderToStaticMarkup(<Badge variant={variant}>Badge</Badge>);
        }
      }),
      bench('render all sizes', () => {
        const sizes = ['sm', 'md'] as const;
        for (const size of sizes) {
          renderToStaticMarkup(<Badge size={size}>Badge</Badge>);
        }
      }),
    );
  });
});
