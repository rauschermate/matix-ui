import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Accordion } from './accordion';

describe('Accordion SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render accordion to HTML', () => {
      renderToStaticMarkup(
        <Accordion.Root>
          <Accordion.Item value="item1">
            <Accordion.Header>
              <Accordion.Trigger>Section 1</Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel>Content for section 1</Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="item2">
            <Accordion.Header>
              <Accordion.Trigger>Section 2</Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel>Content for section 2</Accordion.Panel>
          </Accordion.Item>
        </Accordion.Root>,
      );
    }).run();
  });
});
