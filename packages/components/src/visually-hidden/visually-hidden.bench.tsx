import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { VisuallyHidden } from './visually-hidden';

describe('VisuallyHidden SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render visually hidden span', () => {
      renderToStaticMarkup(<VisuallyHidden>Screen reader text</VisuallyHidden>);
    }).run();
  });
});
