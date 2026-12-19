import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Reasoning } from './reasoning';

describe('Reasoning SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed reasoning to HTML', () => {
        renderToStaticMarkup(
          <Reasoning.Root duration={12000}>
            <Reasoning.Trigger />
            <Reasoning.Content>The user asks for a short answer.</Reasoning.Content>
          </Reasoning.Root>,
        );
      }),
      bench('render a streaming reasoning to HTML', () => {
        renderToStaticMarkup(
          <Reasoning.Root streaming>
            <Reasoning.Trigger />
            <Reasoning.Content maxHeight={240}>
              The user asks for a short answer. I compare the two options first.
            </Reasoning.Content>
          </Reasoning.Root>,
        );
      }),
    );
  });
});
