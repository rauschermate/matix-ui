import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Textarea } from './textarea';

describe('Textarea SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders default Textarea', () => {
        renderToString(<Textarea aria-label="bench" />);
      }),
      bench('renders autoResize Textarea', () => {
        renderToString(<Textarea aria-label="bench" autoResize />);
      }),
    );
  });
});
