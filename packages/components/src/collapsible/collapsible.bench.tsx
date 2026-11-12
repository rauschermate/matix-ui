import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Collapsible } from './collapsible';

describe('Collapsible SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render collapsible (closed) to HTML', () => {
        renderToStaticMarkup(
          <Collapsible.Root>
            <Collapsible.Trigger>Toggle section</Collapsible.Trigger>
            <Collapsible.Panel>
              <p>Hidden content</p>
            </Collapsible.Panel>
          </Collapsible.Root>,
        );
      }),
      bench('render collapsible (open) to HTML', () => {
        renderToStaticMarkup(
          <Collapsible.Root defaultOpen>
            <Collapsible.Trigger>Toggle section</Collapsible.Trigger>
            <Collapsible.Panel>
              <p>Visible content</p>
            </Collapsible.Panel>
          </Collapsible.Root>,
        );
      }),
    );
  });
});
