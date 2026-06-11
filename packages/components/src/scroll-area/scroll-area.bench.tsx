import { bench, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ScrollArea } from './scroll-area';

describe('ScrollArea SSR benchmark', () => {
  bench('render scroll area to HTML', () => {
    renderToStaticMarkup(
      <ScrollArea.Root style={{ height: '200px', width: '300px' }}>
        <ScrollArea.Viewport>
          <div>Content</div>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar orientation="vertical">
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
        <ScrollArea.Corner />
      </ScrollArea.Root>,
    );
  });
});
