import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { VisuallyHidden } from './visually-hidden';

describe('VisuallyHidden SSR benchmark', () => {
  bench('render visually hidden span', () => {
    renderToStaticMarkup(<VisuallyHidden>Screen reader text</VisuallyHidden>);
  });
});
