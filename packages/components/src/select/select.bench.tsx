import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Select } from './select';

const options = Array.from({ length: 10 }, (_, i) => ({
  value: `option-${i}`,
  label: `Option ${i + 1}`,
}));

describe('Select SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders Select trigger (closed)', () => {
        renderToString(<Select options={options} aria-label="bench" />);
      }),
      bench('renders Select with 50 options (closed)', () => {
        const manyOptions = Array.from({ length: 50 }, (_, i) => ({
          value: `option-${i}`,
          label: `Option ${i + 1}`,
        }));
        renderToString(<Select options={manyOptions} aria-label="bench" />);
      }),
    );
  });
});
