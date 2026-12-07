import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChainOfThought } from './chain-of-thought';

describe('ChainOfThought SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed chain of thought to HTML', () => {
        renderToStaticMarkup(
          <ChainOfThought.Root>
            <ChainOfThought.Header status="complete">Researched in 3 steps</ChainOfThought.Header>
          </ChainOfThought.Root>,
        );
      }),
      bench('render an open chain of thought with search results to HTML', () => {
        renderToStaticMarkup(
          <ChainOfThought.Root defaultOpen>
            <ChainOfThought.Header status="active">Researching</ChainOfThought.Header>
            <ChainOfThought.Content>
              <ChainOfThought.Step status="complete" label="Searched the web">
                <ChainOfThought.SearchResults>
                  <ChainOfThought.SearchResult href="https://www.nature.com/articles/abc" />
                  <ChainOfThought.SearchResult href="https://noaa.gov/gulf" />
                </ChainOfThought.SearchResults>
              </ChainOfThought.Step>
              <ChainOfThought.Step status="active" label="Reading 2 sources" />
              <ChainOfThought.Step status="pending" label="Write the answer" />
            </ChainOfThought.Content>
          </ChainOfThought.Root>,
        );
      }),
    );
  });
});
