import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { NumberField } from './number-field';

describe('NumberField SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders default NumberField', () => {
        renderToString(<NumberField aria-label="bench" />);
      }),
      bench('renders NumberField with value and bounds', () => {
        renderToString(
          <NumberField aria-label="bench" defaultValue={50} min={0} max={100} step={5} />,
        );
      }),
    );
  });
});
