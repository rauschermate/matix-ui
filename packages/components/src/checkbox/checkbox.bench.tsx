import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Checkbox } from './checkbox';

describe('Checkbox SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders unchecked Checkbox', () => {
        renderToString(<Checkbox label="Option" />);
      }),
      bench('renders checked Checkbox', () => {
        renderToString(<Checkbox label="Option" defaultChecked />);
      }),
      bench('renders indeterminate Checkbox', () => {
        renderToString(<Checkbox label="Option" indeterminate />);
      }),
    );
  });
});
