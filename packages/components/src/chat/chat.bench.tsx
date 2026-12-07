import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Chat } from './chat';

const turns = Array.from({ length: 20 }, (_, i) =>
  i % 2 === 0 ? `Question ${i / 2 + 1}` : `Answer ${(i + 1) / 2} with a few more words in it.`,
);

describe('Chat SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a thread of 20 turns to HTML', () => {
        renderToStaticMarkup(
          <Chat.Root>
            <Chat.Viewport>
              <Chat.Content>
                {turns.map((text) => (
                  <Chat.Item key={text}>{text}</Chat.Item>
                ))}
              </Chat.Content>
            </Chat.Viewport>
            <Chat.ScrollButton />
          </Chat.Root>,
        );
      }),
      bench('render an empty thread to HTML', () => {
        renderToStaticMarkup(
          <Chat.Root>
            <Chat.Viewport>
              <Chat.Content />
              <Chat.EmptyState title="Start a conversation" description="Ask anything." />
            </Chat.Viewport>
            <Chat.ScrollButton />
          </Chat.Root>,
        );
      }),
    );
  });
});
