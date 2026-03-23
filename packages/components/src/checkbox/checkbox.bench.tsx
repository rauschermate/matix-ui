import { renderToString } from 'react-dom/server';
import { bench, describe } from 'vitest';
import { Checkbox } from './checkbox';

describe('Checkbox SSR benchmark', () => {
  bench('renders unchecked Checkbox', () => {
    renderToString(<Checkbox label="Option" />);
  });

  bench('renders checked Checkbox', () => {
    renderToString(<Checkbox label="Option" defaultChecked />);
  });

  bench('renders indeterminate Checkbox', () => {
    renderToString(<Checkbox label="Option" indeterminate />);
  });
});
