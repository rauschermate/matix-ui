import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Progress } from './progress';

describe('Progress SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders Progress at 50%', () => {
        renderToString(<Progress aria-label="bench" value={50} />);
      }),
      bench('renders indeterminate Progress', () => {
        renderToString(<Progress aria-label="bench" />);
      }),
      bench('renders Progress with label and value', () => {
        renderToString(<Progress label="Upload" value={75} showValue />);
      }),
    );
  });
});
