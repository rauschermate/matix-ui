import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { IconButton } from './icon-button';

describe('IconButton SSR benchmark', () => {
  bench('render icon button to HTML', () => {
    renderToStaticMarkup(
      <IconButton aria-label="Settings">
        <svg aria-hidden="true" width="16" height="16" />
      </IconButton>,
    );
  });
});
