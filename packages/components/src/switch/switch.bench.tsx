import { renderToString } from 'react-dom/server';
import { bench, describe } from 'vitest';
import { Switch } from './switch';

describe('Switch SSR benchmark', () => {
  bench('renders default Switch', () => {
    renderToString(<Switch label="Toggle" />);
  });

  bench('renders checked Switch', () => {
    renderToString(<Switch label="Toggle" defaultChecked />);
  });
});
