import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Input } from './input';

describe('Input SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders default Input to string', () => {
        renderToString(<Input aria-label="bench" />);
      }),
      bench('renders Input with prefix and suffix', () => {
        renderToString(
          <Input aria-label="bench" prefix={<span>$</span>} suffix={<span>USD</span>} />,
        );
      }),
      bench('renders all sizes', () => {
        renderToString(
          <>
            <Input aria-label="sm" size="sm" />
            <Input aria-label="md" size="md" />
            <Input aria-label="lg" size="lg" />
          </>,
        );
      }),
    );
  });
});
