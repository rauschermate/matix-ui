import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { RadioGroup } from './radio-group';

const options = [
  { value: 'a', label: 'Option A' },
  { value: 'b', label: 'Option B' },
  { value: 'c', label: 'Option C' },
];

describe('RadioGroup SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders vertical RadioGroup', () => {
        renderToString(<RadioGroup aria-label="Options" options={options} />);
      }),
      bench('renders horizontal RadioGroup', () => {
        renderToString(
          <RadioGroup aria-label="Options" options={options} orientation="horizontal" />,
        );
      }),
    );
  });
});
