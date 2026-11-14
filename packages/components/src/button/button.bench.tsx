import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from './button';

describe('Button SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render solid md button to HTML', () => {
        renderToStaticMarkup(
          <Button variant="solid" size="md">
            Click me
          </Button>,
        );
      }),
      bench('render all variants', () => {
        const variants = ['solid', 'outline', 'ghost', 'soft', 'link'] as const;
        for (const variant of variants) {
          renderToStaticMarkup(<Button variant={variant}>Button</Button>);
        }
      }),
      bench('render all sizes', () => {
        const sizes = ['xs', 'sm', 'md', 'lg'] as const;
        for (const size of sizes) {
          renderToStaticMarkup(<Button size={size}>Button</Button>);
        }
      }),
    );
  });
});
