import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';

// React 19 no longer warns about a layout effect on the server, so the spy
// keeps this test able to fail for React 18 users.
const layoutEffect = vi.hoisted(() => vi.fn());
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useLayoutEffect: (...args: Parameters<typeof react.useLayoutEffect>) => {
      layoutEffect();
      return react.useLayoutEffect(...args);
    },
  };
});

// The setup file needs jsdom, so the test hides `document` while the module
// loads, as a server has none.
vi.stubGlobal('document', undefined);
const { Chat } = await import('./chat');
vi.unstubAllGlobals();

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Chat on the server', () => {
  it('renders to a string with no warning and no layout effect', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const html = renderToString(
      <Chat.Root>
        <Chat.Viewport>
          <Chat.Content>
            <Chat.Item>Hello</Chat.Item>
          </Chat.Content>
          <Chat.EmptyState title="Start a conversation" />
        </Chat.Viewport>
        <Chat.ScrollButton />
      </Chat.Root>,
    );
    expect(html).toContain('role="log"');
    expect(error).not.toHaveBeenCalled();
    expect(layoutEffect).not.toHaveBeenCalled();
  });
});
