import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Separator } from './separator';

describe('Separator SSR benchmark', () => {
  bench('render horizontal separator to HTML', () => {
    renderToStaticMarkup(<Separator orientation="horizontal" />);
  });

  bench('render vertical separator to HTML', () => {
    renderToStaticMarkup(<Separator orientation="vertical" />);
  });
});
