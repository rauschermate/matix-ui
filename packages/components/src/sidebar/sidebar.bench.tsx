import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Sidebar } from './sidebar';

describe('Sidebar SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a flat sidebar to HTML', () => {
        renderToStaticMarkup(
          <Sidebar.Root>
            <Sidebar.Content>
              <Sidebar.Item href="/inbox" count={4}>
                Inbox
              </Sidebar.Item>
              <Sidebar.Item href="/my-issues">My issues</Sidebar.Item>
            </Sidebar.Content>
          </Sidebar.Root>,
        );
      }),
      bench('render a sidebar with sections and a group to HTML', () => {
        renderToStaticMarkup(
          <Sidebar.Root defaultWidth="compact">
            <Sidebar.Header>
              <Sidebar.Item>Acme</Sidebar.Item>
            </Sidebar.Header>
            <Sidebar.Content>
              <Sidebar.Section label="Workspace">
                <Sidebar.Item href="/projects">Projects</Sidebar.Item>
                <Sidebar.Item href="/views">Views</Sidebar.Item>
              </Sidebar.Section>
              <Sidebar.Section label="Your teams">
                <Sidebar.Item href="/engineering">Engineering</Sidebar.Item>
                <Sidebar.Group>
                  <Sidebar.Item href="/engineering/issues" aria-current="page">
                    Issues
                  </Sidebar.Item>
                  <Sidebar.Item href="/engineering/cycles">Cycles</Sidebar.Item>
                </Sidebar.Group>
              </Sidebar.Section>
            </Sidebar.Content>
          </Sidebar.Root>,
        );
      }),
    );
  });
});
