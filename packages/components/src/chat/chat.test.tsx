import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { createRef } from 'react';
import * as stylex from '@stylexjs/stylex';
import { act, atomicClass, fireEvent, render, screen } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Chat, type ChatActions } from './chat';

const testSx = stylex.create({ custom: { color: 'red' } });

// jsdom has no layout. The viewport gets a fake scroll box: a content height,
// a visible height, and a position that the browser clamps. Each fake
// ResizeObserver callback stands for one frame in which the content changed size.
const box = { scrollHeight: 1000, clientHeight: 400 };
const positions = new WeakMap<Element, number>();
const scrollCalls: ScrollToOptions[] = [];
const observers = new Set<() => void>();

const isViewport = (el: Element) => el.hasAttribute('data-chat-viewport');
const maxTop = () => Math.max(0, box.scrollHeight - box.clientHeight);

function setTop(el: Element, value: number) {
  const next = Math.min(Math.max(0, value), maxTop());
  const changed = next !== (positions.get(el) ?? 0);
  positions.set(el, next);
  return changed;
}

beforeEach(() => {
  box.scrollHeight = 1000;
  box.clientHeight = 400;
  scrollCalls.length = 0;
  observers.clear();
  const proto = HTMLElement.prototype;
  Object.defineProperty(proto, 'scrollHeight', {
    configurable: true,
    get() {
      return isViewport(this) ? box.scrollHeight : 0;
    },
  });
  Object.defineProperty(proto, 'clientHeight', {
    configurable: true,
    get() {
      return isViewport(this) ? box.clientHeight : 0;
    },
  });
  Object.defineProperty(proto, 'scrollTop', {
    configurable: true,
    get() {
      return positions.get(this) ?? 0;
    },
    set(value: number) {
      setTop(this, value);
    },
  });
  proto.scrollTo = function scrollTo(this: HTMLElement, options?: ScrollToOptions | number) {
    const opts = typeof options === 'object' ? options : {};
    scrollCalls.push(opts);
    if (setTop(this, opts.top ?? 0)) this.dispatchEvent(new Event('scroll'));
  } as typeof proto.scrollTo;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
      }
      observe() {
        observers.add(this.callback);
      }
      unobserve() {}
      disconnect() {
        observers.delete(this.callback);
      }
    },
  );
});

afterEach(() => {
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
  for (const key of ['scrollHeight', 'clientHeight', 'scrollTop', 'scrollTo']) delete proto[key];
  vi.unstubAllGlobals();
});

/** The content grows by `by` pixels, as a streamed token or a new turn does. */
function grow(by: number) {
  box.scrollHeight += by;
  act(() => {
    for (const callback of observers) callback();
  });
}

/** The reader moves the scroll position, as a scrollbar drag does. */
function userScroll(el: HTMLElement, top: number) {
  setTop(el, top);
  fireEvent.scroll(el);
}

function Thread(props: {
  autoScroll?: boolean;
  actionsRef?: React.RefObject<ChatActions | null>;
  streaming?: boolean;
}) {
  return (
    <Chat.Root autoScroll={props.autoScroll} actionsRef={props.actionsRef} data-testid="root">
      <Chat.Viewport>
        <Chat.Content streaming={props.streaming}>
          <Chat.Item>What is a log role?</Chat.Item>
          <Chat.Item>A live region for messages in order.</Chat.Item>
        </Chat.Content>
      </Chat.Viewport>
      <Chat.ScrollButton />
    </Chat.Root>
  );
}

const viewport = () => screen.getByRole('region', { name: 'Conversation' });
const root = () => screen.getByTestId('root');
const bottomGap = () => box.scrollHeight - box.clientHeight - viewport().scrollTop;

describe('Chat follow mode', () => {
  it('opens at the end of a long thread', () => {
    render(<Thread />);
    expect(viewport().scrollTop).toBe(600);
    expect(root()).not.toHaveAttribute('data-scrolled-up');
  });

  it('follows the content as it grows while the reader is at the end', () => {
    render(<Thread />);
    for (let i = 0; i < 5; i++) grow(24);
    expect(viewport().scrollTop).toBe(720);
    expect(bottomGap()).toBe(0);
    expect(root()).not.toHaveAttribute('data-scrolled-up');
  });

  it('jumps without a glide while it follows', () => {
    render(<Thread />);
    grow(24);
    expect(scrollCalls.at(-1)).toEqual({ top: 1024, behavior: 'instant' });
  });

  it('stays where the reader scrolled up', () => {
    render(<Thread />);
    userScroll(viewport(), 300);
    grow(200);
    expect(viewport().scrollTop).toBe(300);
    expect(root()).toHaveAttribute('data-scrolled-up');
  });

  it('releases the follow on a wheel up, even inside the threshold', () => {
    render(<Thread />);
    fireEvent.wheel(viewport(), { deltaY: -2 });
    userScroll(viewport(), 598);
    grow(50);
    expect(viewport().scrollTop).toBe(598);
    expect(root()).toHaveAttribute('data-scrolled-up');
  });

  it('releases the follow on a key that scrolls up', () => {
    render(<Thread />);
    fireEvent.keyDown(viewport(), { key: 'PageUp' });
    grow(50);
    expect(viewport().scrollTop).toBe(600);
  });

  it('releases the follow when a finger drags the thread down', () => {
    render(<Thread />);
    fireEvent.touchStart(viewport(), { touches: [{ clientY: 100 }] });
    fireEvent.touchMove(viewport(), { touches: [{ clientY: 140 }] });
    grow(50);
    expect(viewport().scrollTop).toBe(600);
  });

  it('keeps the follow on a wheel down', () => {
    render(<Thread />);
    fireEvent.wheel(viewport(), { deltaY: 40 });
    grow(50);
    expect(bottomGap()).toBe(0);
  });

  it('ignores up keys typed into a field in the thread', () => {
    render(
      <Chat.Root>
        <Chat.Viewport>
          <Chat.Content>
            <Chat.Item>
              <textarea aria-label="Edit" />
            </Chat.Item>
          </Chat.Content>
        </Chat.Viewport>
      </Chat.Root>,
    );
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'ArrowUp' });
    grow(50);
    expect(bottomGap()).toBe(0);
  });

  it('keeps the follow when the content shrinks and the position clamps', () => {
    render(<Thread />);
    box.scrollHeight = 900;
    userScroll(viewport(), 500);
    grow(40);
    expect(bottomGap()).toBe(0);
  });

  it('follows again when the reader returns to the end', () => {
    render(<Thread />);
    userScroll(viewport(), 300);
    grow(100);
    userScroll(viewport(), 700);
    expect(root()).not.toHaveAttribute('data-scrolled-up');
    grow(60);
    expect(bottomGap()).toBe(0);
  });

  it('counts a position a few pixels from the end as the end', () => {
    render(<Thread />);
    userScroll(viewport(), 300);
    userScroll(viewport(), 597);
    expect(root()).not.toHaveAttribute('data-scrolled-up');
    grow(30);
    expect(bottomGap()).toBe(0);
  });
});

describe('Chat.ScrollButton', () => {
  it('has an accessible name', () => {
    render(<Thread />);
    expect(screen.getByRole('button', { name: 'Scroll to end' })).toBeInTheDocument();
  });

  it('takes a custom name and icon', () => {
    render(
      <Chat.Root>
        <Chat.Viewport />
        <Chat.ScrollButton aria-label="Zum Ende">
          <svg data-testid="icon" />
        </Chat.ScrollButton>
      </Chat.Root>,
    );
    expect(screen.getByRole('button', { name: 'Zum Ende' })).toContainElement(
      screen.getByTestId('icon'),
    );
  });

  it('scrolls to the end, follows again, and moves focus to the thread', async () => {
    const { user } = render(<Thread />);
    userScroll(viewport(), 200);
    grow(100);
    expect(root()).toHaveAttribute('data-scrolled-up');

    await user.click(screen.getByRole('button', { name: 'Scroll to end' }));
    expect(scrollCalls.at(-1)).toEqual({ top: 1100, behavior: undefined });
    expect(bottomGap()).toBe(0);
    expect(root()).not.toHaveAttribute('data-scrolled-up');
    expect(viewport()).toHaveFocus();

    grow(40);
    expect(bottomGap()).toBe(0);
  });

  it('works from the keyboard', async () => {
    const { user } = render(<Thread />);
    userScroll(viewport(), 0);
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    expect(bottomGap()).toBe(0);
  });

  it('does nothing when onClick prevents the default', async () => {
    const { user } = render(
      <Chat.Root>
        <Chat.Viewport />
        <Chat.ScrollButton onClick={(event) => event.preventDefault()} />
      </Chat.Root>,
    );
    userScroll(viewport(), 0);
    await user.click(screen.getByRole('button'));
    expect(viewport().scrollTop).toBe(0);
  });
});

describe('Chat autoScroll', () => {
  it('keeps the view still with autoScroll={false}', () => {
    render(<Thread autoScroll={false} />);
    expect(viewport().scrollTop).toBe(0);
    expect(root()).toHaveAttribute('data-scrolled-up');
    userScroll(viewport(), 600);
    grow(100);
    expect(viewport().scrollTop).toBe(600);
  });

  it('still scrolls to the end on the button with autoScroll={false}', async () => {
    const { user } = render(<Thread autoScroll={false} />);
    await user.click(screen.getByRole('button', { name: 'Scroll to end' }));
    expect(bottomGap()).toBe(0);
  });

  it('gives scrollToEnd() through actionsRef', () => {
    const actionsRef = createRef<ChatActions>();
    render(<Thread actionsRef={actionsRef} />);
    userScroll(viewport(), 100);
    act(() => actionsRef.current?.scrollToEnd('instant'));
    expect(scrollCalls.at(-1)).toEqual({ top: 1000, behavior: 'instant' });
    expect(bottomGap()).toBe(0);
    grow(30);
    expect(bottomGap()).toBe(0);
  });
});

describe('Chat accessibility', () => {
  it('names the viewport and lets it take focus', () => {
    render(<Thread />);
    expect(viewport()).toHaveAttribute('tabindex', '0');
  });

  it('takes a name from aria-labelledby in place of the default', () => {
    render(
      <>
        <h2 id="title">Support</h2>
        <Chat.Root>
          <Chat.Viewport aria-labelledby="title" />
        </Chat.Root>
      </>,
    );
    const region = screen.getByRole('region', { name: 'Support' });
    expect(region).not.toHaveAttribute('aria-label');
  });

  it('puts the turns in a polite log that announces additions only', () => {
    render(<Thread />);
    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');
    expect(log).toHaveAttribute('aria-relevant', 'additions');
    expect(log).not.toHaveAttribute('aria-busy');
    expect(log.children).toHaveLength(2);
  });

  it('marks the log busy while a reply streams', () => {
    render(<Thread streaming />);
    expect(screen.getByRole('log')).toHaveAttribute('aria-busy', 'true');
  });

  it('hides the arrow from assistive technology', () => {
    render(<Thread />);
    expect(screen.getByRole('button').querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Thread />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations with an empty state', async () => {
    const { container } = render(
      <Chat.Root>
        <Chat.Viewport>
          <Chat.Content />
          <Chat.EmptyState icon={<svg />} title="No messages" description="Ask a question." />
        </Chat.Viewport>
      </Chat.Root>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Chat.EmptyState', () => {
  it('shows an icon, a title, a description, and extra content', () => {
    render(
      <Chat.EmptyState
        icon={<svg data-testid="icon" />}
        title="Start a conversation"
        description="Ask about your data."
      >
        <button type="button">Show an example</button>
      </Chat.EmptyState>,
    );
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Start a conversation')).toBeInTheDocument();
    expect(screen.getByText('Ask about your data.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show an example' })).toBeInTheDocument();
  });

  it('puts the extra content in its own group, with space above it', async () => {
    const chat = await stylexRules(require.resolve('./chat.styles.ts'));
    render(
      <Chat.EmptyState title="Empty" description="Ask a question.">
        <button type="button">Example</button>
      </Chat.EmptyState>,
    );
    const group = screen.getByRole('button').parentElement!;
    expect(group).not.toBe(screen.getByText('Ask a question.').parentElement);
    expect(rulesFor(group, chat)).toMatch(/margin-(block-start|top):/);
  });

  it('renders nothing for the slots it does not get', () => {
    render(<Chat.EmptyState data-testid="empty" title="Empty" />);
    expect(screen.getByTestId('empty').children).toHaveLength(1);
  });
});

describe('Chat styles', () => {
  async function rules() {
    return stylexRules(require.resolve('./chat.styles.ts'));
  }

  it('hides the empty state once the log has items', async () => {
    const chat = await rules();
    render(<Chat.EmptyState title="Empty" data-testid="empty" />);
    const css = rulesFor(screen.getByTestId('empty'), chat);
    expect(css).toMatch(/:not\(:empty\) ~ \*[^{]*\{display:none/);
  });

  it('shows the scroll button only when the reader is not at the end', async () => {
    const chat = await rules();
    render(<Thread />);
    const wrapper = screen.getByRole('button').parentElement!;
    const css = rulesFor(wrapper, chat);
    expect(css).toMatch(/^\.[a-z0-9]+\{visibility:hidden/m);
    expect(css).toMatch(/\[data-scrolled-up\][^{]*\{visibility:visible/);
    expect(css).toMatch(/\[data-scrolled-up\][^{]*\{opacity:1/);
  });

  it('animates the button with transform and opacity, and not under reduced motion', async () => {
    const chat = await rules();
    render(<Thread />);
    const css = rulesFor(screen.getByRole('button').parentElement!, chat);
    expect(css).toContain('transition-property:opacity,transform,visibility');
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*transition-duration:0s/);
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*transform:none/);
  });

  it('glides a button scroll only when motion is fine', async () => {
    const chat = await rules();
    render(<Thread />);
    const css = rulesFor(viewport(), chat);
    expect(css).toMatch(/no-preference\)[^{]*\{[^}]*scroll-behavior:smooth/);
  });
});

describe('Chat pass-through', () => {
  it('applies sx to every part', () => {
    const { container } = render(
      <Chat.Root sx={testSx.custom} data-testid="root">
        <Chat.Viewport sx={testSx.custom}>
          <Chat.Content sx={testSx.custom}>
            <Chat.Item sx={testSx.custom}>Hi</Chat.Item>
          </Chat.Content>
          <Chat.EmptyState sx={testSx.custom} title="Empty" />
        </Chat.Viewport>
        <Chat.ScrollButton sx={testSx.custom} />
      </Chat.Root>,
    );
    const custom = atomicClass(testSx.custom);
    expect(root()).toHaveClass(custom);
    expect(viewport()).toHaveClass(custom);
    expect(screen.getByRole('log')).toHaveClass(custom);
    expect(screen.getByText('Hi')).toHaveClass(custom);
    expect(screen.getByText('Empty').parentElement).toHaveClass(custom);
    expect(screen.getByRole('button')).toHaveClass(custom);
    expect(container.querySelectorAll(`.${custom}`)).toHaveLength(6);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-item' } as unknown as Record<string, never>;
    render(<Chat.Item {...cast}>Hi</Chat.Item>);
    const item = screen.getByText('Hi');
    expect(item).toHaveClass('my-item');
    expect(item.className).toContain('chat__styles.item');
  });

  it('forwards other props', () => {
    render(
      <Chat.Root id="thread" data-testid="root">
        <Chat.Viewport />
      </Chat.Root>,
    );
    expect(root()).toHaveAttribute('id', 'thread');
  });
});
