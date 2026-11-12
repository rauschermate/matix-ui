import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Combobox } from './combobox';

const options = Array.from({ length: 20 }, (_, i) => ({
  value: `opt-${i}`,
  label: `Option ${i + 1}`,
}));

describe('Combobox SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders Combobox (closed)', () => {
        renderToString(<Combobox options={options} aria-label="bench" />);
      }),
      bench('renders Combobox with 100 options (closed)', () => {
        const manyOptions = Array.from({ length: 100 }, (_, i) => ({
          value: `opt-${i}`,
          label: `Option ${i + 1}`,
        }));
        renderToString(<Combobox options={manyOptions} aria-label="bench" />);
      }),
    );
  });
});
