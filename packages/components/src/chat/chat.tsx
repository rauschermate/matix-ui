'use client';

import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { IconButton } from '../icon-button/icon-button';
import { marker, styles } from './chat.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface ChatActions {
  /** Scrolls to the end and starts the follow mode again. Without a behavior, the scroll glides unless the user prefers reduced motion. */
  scrollToEnd(behavior?: ScrollBehavior): void;
}

type DivProps = Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'>;

interface ChatRootProps extends DivProps {
  /** Follows new content while the reader is at the end. Set `false` to keep the view still. */
  autoScroll?: boolean;
  /** Gets `scrollToEnd()`. */
  actionsRef?: RefObject<ChatActions | null>;
  sx?: StyleXStyles;
}

interface ChatContentProps extends DivProps {
  /** Set while a reply streams in. It sets `aria-busy`, so a screen reader can wait for the full reply. */
  streaming?: boolean;
  sx?: StyleXStyles;
}

interface ChatPartProps extends DivProps {
  sx?: StyleXStyles;
}

interface ChatEmptyStateProps extends Omit<DivProps, 'title'> {
  /** An icon above the title. Size it to `1em`. */
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Shows under the description, for example prompt suggestions. */
  children?: ReactNode;
  sx?: StyleXStyles;
}

interface ChatScrollButtonProps extends Omit<
  ComponentProps<typeof IconButton>,
  'aria-label' | 'size'
> {
  /** The accessible name of the button. */
  'aria-label'?: string;
  /** A custom icon in place of the arrow. Size it to `1em`. */
  children?: ReactNode;
}

// ── Follow mode ────────────────────────────────────────────────────

const THRESHOLD = 4;
const UP_KEYS = /^(ArrowUp|PageUp|Home)$/;

// The scroll button finds the controls of its root through the DOM, so the
// parts need no React Context.
const controls = new WeakMap<Element, (behavior?: ScrollBehavior) => void>();

// React 18 warns about useLayoutEffect in each server render, and the effect never runs there.
const useBrowserLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

function ChatRoot({ autoScroll = true, actionsRef, sx: overrideSx, ...props }: ChatRootProps) {
  const ref = useRef<HTMLDivElement>(null);
  const follow = useRef(true);

  useImperativeHandle(
    actionsRef,
    () => ({
      scrollToEnd: (behavior) => {
        if (ref.current) controls.get(ref.current)?.(behavior);
      },
    }),
    [],
  );

  // A layout effect, so a long thread opens at its end with no frame at the top.
  useBrowserLayoutEffect(() => {
    const root = ref.current;
    const el = root?.querySelector<HTMLElement>('[data-chat-viewport]');
    if (!root || !el) return;

    let lastTop = el.scrollTop;
    let lastHeight = el.scrollHeight;
    let gliding = false;
    let touchY = 0;

    const atEnd = () => el.scrollHeight - el.clientHeight - el.scrollTop <= THRESHOLD;
    const sync = () => root.toggleAttribute('data-scrolled-up', !atEnd());
    const release = () => {
      if (el.scrollTop > 0) follow.current = gliding = false;
    };

    const scrollToEnd = (behavior?: ScrollBehavior) => {
      follow.current = true;
      gliding = behavior !== 'instant' && !atEnd();
      el.scrollTo({ top: el.scrollHeight, behavior });
    };

    // Content grows without a render of Chat while a reply streams, so the
    // follow listens to the size, not to React.
    const observer = new ResizeObserver(() => {
      if (follow.current && autoScroll) {
        el.scrollTo({ top: el.scrollHeight, behavior: gliding ? undefined : 'instant' });
      }
      sync();
    });

    // A scroll that moves up is the reader's, unless the content shrank and
    // the browser clamped the position.
    const onScroll = () => {
      const top = el.scrollTop;
      const height = el.scrollHeight;
      if (top < lastTop - 1 && height >= lastHeight) follow.current = gliding = false;
      else if (atEnd()) {
        follow.current = true;
        gliding = false;
      }
      lastTop = top;
      lastHeight = height;
      sync();
    };

    // These release the follow before the scroll event arrives, so a new
    // token cannot pull the view back while the reader starts to scroll up.
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY < 0) release();
    };
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      if (y > touchY) release();
      touchY = y;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.target as Element).closest('input,textarea,select,[contenteditable]')) return;
      if (UP_KEYS.test(event.key) || (event.key === ' ' && event.shiftKey)) release();
    };

    const passive = { passive: true };
    el.addEventListener('scroll', onScroll, passive);
    el.addEventListener('wheel', onWheel, passive);
    el.addEventListener('touchstart', onTouchStart, passive);
    el.addEventListener('touchmove', onTouchMove, passive);
    el.addEventListener('keydown', onKeyDown);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    controls.set(root, scrollToEnd);

    if (follow.current && autoScroll) scrollToEnd('instant');
    sync();

    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('keydown', onKeyDown);
      observer.disconnect();
      controls.delete(root);
    };
  }, [autoScroll]);

  return (
    <div
      ref={ref}
      data-chat-root=""
      {...props}
      className={cx(props, marker, styles.root, overrideSx)}
    />
  );
}

// ── Parts ──────────────────────────────────────────────────────────

// A scroll container must take focus, so keyboard users can scroll it.
function ChatViewport({ sx: overrideSx, children, ...props }: ChatPartProps) {
  const { animate } = useMatixConfig();
  return (
    <div
      data-chat-viewport=""
      tabIndex={0}
      role="region"
      {...(props['aria-labelledby'] ? null : { 'aria-label': 'Conversation' })}
      {...props}
      className={cx(props, styles.viewport, animate !== false && styles.smooth, overrideSx)}
    >
      <div {...stylex.props(styles.track)}>{children}</div>
    </div>
  );
}

// A log announces each new turn once. `additions` keeps a screen reader from
// reading each token that streams into a turn.
function ChatContent({ streaming, sx: overrideSx, ...props }: ChatContentProps) {
  return (
    <div
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-busy={streaming || undefined}
      {...props}
      className={cx(props, marker, styles.content, overrideSx)}
    />
  );
}

function ChatItem({ sx: overrideSx, ...props }: ChatPartProps) {
  return <div data-chat-item="" {...props} className={cx(props, styles.item, overrideSx)} />;
}

function ChatEmptyState({
  icon,
  title,
  description,
  children,
  sx: overrideSx,
  ...props
}: ChatEmptyStateProps) {
  return (
    <div {...props} className={cx(props, styles.emptyState, overrideSx)}>
      {icon != null && (
        <span aria-hidden="true" {...stylex.props(styles.emptyIcon)}>
          {icon}
        </span>
      )}
      {title != null && <div {...stylex.props(styles.emptyTitle)}>{title}</div>}
      {description != null && <div {...stylex.props(styles.emptyDescription)}>{description}</div>}
      {children != null && <div {...stylex.props(styles.emptyContent)}>{children}</div>}
    </div>
  );
}

// A local path: an import from the shared icon set adds every icon to this entry.
const ARROW_DOWN = 'M12 5v14m7-7-7 7-7-7';

function ChatScrollButton({
  'aria-label': label = 'Scroll to end',
  variant = 'outline',
  children,
  onClick,
  sx: overrideSx,
  ...props
}: ChatScrollButtonProps) {
  const { animate } = useMatixConfig();
  return (
    <div {...stylex.props(styles.scrollButton, animate !== false && styles.scrollButtonMotion)}>
      <IconButton
        {...props}
        variant={variant}
        size="sm"
        aria-label={label}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          const root = event.currentTarget.closest('[data-chat-root]');
          if (!root) return;
          controls.get(root)?.();
          // The button hides at the end. Focus moves to the thread, so it is not lost.
          root.querySelector<HTMLElement>('[data-chat-viewport]')?.focus({ preventScroll: true });
        }}
        sx={[styles.button, overrideSx]}
      >
        {children ?? (
          <svg
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={ARROW_DOWN} />
          </svg>
        )}
      </IconButton>
    </div>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Chat = {
  Root: ChatRoot,
  Viewport: ChatViewport,
  Content: ChatContent,
  Item: ChatItem,
  EmptyState: ChatEmptyState,
  ScrollButton: ChatScrollButton,
};

export type {
  ChatActions,
  ChatRootProps,
  ChatContentProps,
  ChatEmptyStateProps,
  ChatScrollButtonProps,
};
