import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Field } from './field';
import { Input } from '../input';

describe('Field SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders Field with label', () => {
        renderToString(
          <Field label="Email">
            <Input type="email" />
          </Field>,
        );
      }),
      bench('renders Field with all parts', () => {
        renderToString(
          <Field label="Email" description="Enter your email." error="Required.">
            <Input type="email" />
          </Field>,
        );
      }),
    );
  });
});
