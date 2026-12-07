import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Queue } from './queue';

describe('Queue SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed section to HTML', () => {
        renderToStaticMarkup(
          <Queue.Root>
            <Queue.Section defaultOpen={false}>
              <Queue.SectionTrigger count={4}>Completed</Queue.SectionTrigger>
            </Queue.Section>
          </Queue.Root>,
        );
      }),
      bench('render a section with items and actions to HTML', () => {
        renderToStaticMarkup(
          <Queue.Root>
            <Queue.Section>
              <Queue.SectionTrigger count={3}>To do</Queue.SectionTrigger>
              <Queue.SectionContent>
                <Queue.List>
                  {['Write the tests', 'Update the docs', 'Tag the release'].map((text) => (
                    <Queue.Item key={text} status="pending">
                      <Queue.ItemIndicator />
                      <Queue.ItemContent>{text}</Queue.ItemContent>
                      <Queue.ItemDescription>Due Friday</Queue.ItemDescription>
                      <Queue.ItemActions>
                        <Queue.ItemAction aria-label="Remove">×</Queue.ItemAction>
                      </Queue.ItemActions>
                    </Queue.Item>
                  ))}
                </Queue.List>
              </Queue.SectionContent>
            </Queue.Section>
          </Queue.Root>,
        );
      }),
    );
  });
});
