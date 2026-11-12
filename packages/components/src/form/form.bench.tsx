import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Form } from './form';
import { Field } from '../field';
import { Input } from '../input';

describe('Form SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders empty Form', () => {
        renderToString(<Form aria-label="bench" />);
      }),
      bench('renders Form with fields', () => {
        renderToString(
          <Form aria-label="bench">
            <Field label="Name">
              <Input />
            </Field>
            <Field label="Email">
              <Input type="email" />
            </Field>
            <Field label="Message">
              <Input />
            </Field>
          </Form>,
        );
      }),
    );
  });
});
