import { renderToString } from 'react-dom/server';
import { bench, describe } from 'vitest';
import { Field } from './field';
import { Input } from '../input';

describe('Field SSR benchmark', () => {
  bench('renders Field with label', () => {
    renderToString(
      <Field label="Email">
        <Input type="email" />
      </Field>,
    );
  });

  bench('renders Field with all parts', () => {
    renderToString(
      <Field label="Email" description="Enter your email." error="Required.">
        <Input type="email" />
      </Field>,
    );
  });
});
