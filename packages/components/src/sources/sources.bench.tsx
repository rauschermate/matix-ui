import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Sources } from './sources';

describe('Sources SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed source list to HTML', () => {
        renderToStaticMarkup(
          <Sources.Root>
            <Sources.Trigger count={3} />
          </Sources.Root>,
        );
      }),
      bench('render an open source list to HTML', () => {
        renderToStaticMarkup(
          <Sources.Root defaultOpen>
            <Sources.Trigger count={3} />
            <Sources.Content>
              <Sources.Source href="https://www.nature.com/articles/abc" title="Ocean heat" />
              <Sources.Source href="https://en.wikipedia.org/wiki/Gulf_Stream" />
              <Sources.Source href="https://noaa.gov/gulf" title="NOAA">
                Updated 2024
              </Sources.Source>
            </Sources.Content>
          </Sources.Root>,
        );
      }),
    );
  });
});
