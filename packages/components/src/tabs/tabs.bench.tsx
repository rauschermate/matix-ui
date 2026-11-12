import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Tabs } from './tabs';

describe('Tabs SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench('render tabs to HTML', () => {
      renderToStaticMarkup(
        <Tabs.Root defaultValue="tab1">
          <Tabs.List>
            <Tabs.Tab value="tab1">Tab 1</Tabs.Tab>
            <Tabs.Tab value="tab2">Tab 2</Tabs.Tab>
            <Tabs.Tab value="tab3">Tab 3</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="tab1">Panel 1</Tabs.Panel>
          <Tabs.Panel value="tab2">Panel 2</Tabs.Panel>
          <Tabs.Panel value="tab3">Panel 3</Tabs.Panel>
        </Tabs.Root>,
      );
    }).run();
  });
});
