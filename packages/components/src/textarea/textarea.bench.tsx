import { renderToString } from 'react-dom/server';
import { bench, describe } from 'vitest';
import { Textarea } from './textarea';

describe('Textarea SSR benchmark', () => {
  bench('renders default Textarea', () => {
    renderToString(<Textarea aria-label="bench" />);
  });

  bench('renders autoResize Textarea', () => {
    renderToString(<Textarea aria-label="bench" autoResize />);
  });
});
