import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Avatar } from './avatar';

describe('Avatar SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render avatar with fallback initials', () => {
        renderToStaticMarkup(<Avatar fallback="AB" alt="Alice Brown" />);
      }),
      bench('render avatar with image + fallback', () => {
        renderToStaticMarkup(
          <Avatar src="https://example.com/photo.jpg" alt="User photo" fallback="UP" />,
        );
      }),
      bench('render all sizes', () => {
        const sizes = ['sm', 'md', 'lg'] as const;
        for (const size of sizes) {
          renderToStaticMarkup(<Avatar size={size} fallback="AB" alt="Test" />);
        }
      }),
    );
  });
});
