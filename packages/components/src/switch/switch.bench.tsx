import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Switch } from './switch';

describe('Switch SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders default Switch', () => {
        renderToString(<Switch label="Toggle" />);
      }),
      bench('renders checked Switch', () => {
        renderToString(<Switch label="Toggle" defaultChecked />);
      }),
    );
  });
});
