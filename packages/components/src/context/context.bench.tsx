import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Context } from './context';

describe('Context SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed context trigger to HTML', () => {
        renderToStaticMarkup(
          <Context.Root usedTokens={12_400} maxTokens={200_000}>
            <Context.Trigger />
          </Context.Root>,
        );
      }),
      bench('render an open context card to HTML', () => {
        renderToStaticMarkup(
          <Context.Root usedTokens={170_000} maxTokens={200_000} defaultOpen>
            <Context.Trigger />
            <Context.Content>
              <Context.Header />
              <Context.Body>
                <Context.Usage label="Input" tokens={120_000} cost={0.36} />
                <Context.Usage label="Output" tokens={50_000} cost={0.75} />
              </Context.Body>
              <Context.Footer>Total $1.11</Context.Footer>
            </Context.Content>
          </Context.Root>,
        );
      }),
    );
  });
});
