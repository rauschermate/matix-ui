import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Task } from './task';

describe('Task SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed task to HTML', () => {
        renderToStaticMarkup(
          <Task.Root status="done">
            <Task.Trigger title="Found the chat hook" />
          </Task.Root>,
        );
      }),
      bench('render a running task with items to HTML', () => {
        renderToStaticMarkup(
          <Task.Root status="running">
            <Task.Trigger title="Finding the chat hook" />
            <Task.Content>
              <Task.Item status="done">
                Read <Task.ItemFile>package.json</Task.ItemFile>
              </Task.Item>
              <Task.Item status="done">Searched for “useChat”</Task.Item>
              <Task.Item status="running">
                Reading <Task.ItemFile>src/hooks/use-chat.ts</Task.ItemFile>
              </Task.Item>
            </Task.Content>
          </Task.Root>,
        );
      }),
    );
  });
});
