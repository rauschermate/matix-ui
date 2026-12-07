// No "use client": only the action parts need the browser. The build still
// ships the entry as a client module, because the folder holds a client file.

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
import { Avatar } from '../avatar/avatar';
import { styles as hidden } from '../visually-hidden/visually-hidden.styles';
import { MessageAction, MessageActions, MessageCopyAction } from './message-actions';
import { prose, rootMarker, styles } from './message.styles';
import { cx } from '../_utils/cx';

type MessageFrom = 'user' | 'assistant';

interface MessageRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** Who wrote the turn. A user turn is a bubble at the inline end. */
  from?: MessageFrom;
  /**
   * The name of the speaker, as hidden text at the start of the turn for
   * screen readers. Defaults to "You" or "Assistant".
   */
  label?: string;
  /** Fades the turn in with a small rise. Set it on a new message only, not on the history. */
  animate?: boolean;
  sx?: StyleXStyles;
}

interface MessageAvatarProps extends Omit<ComponentProps<typeof Avatar>, 'size'> {}

interface MessagePartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

const defaultLabels: Record<MessageFrom, string> = { user: 'You', assistant: 'Assistant' };

function MessageRoot({
  from = 'assistant',
  label,
  animate = false,
  sx: overrideSx,
  children,
  ...props
}: MessageRootProps) {
  return (
    <div
      data-message=""
      data-from={from}
      {...props}
      className={cx(
        props,
        rootMarker,
        styles.root,
        from === 'user' ? styles.rootUser : styles.rootAssistant,
        animate && styles.enter,
        overrideSx,
      )}
    >
      {/* The colon makes a screen reader pause between the name and the text. */}
      <span {...stylex.props(hidden.base)}>{label ?? defaultLabels[from]}:</span>
      {children}
    </div>
  );
}

function MessageAvatar({ sx: overrideSx, ...props }: MessageAvatarProps) {
  return <Avatar data-message-avatar="" {...props} size="sm" sx={[styles.avatar, overrideSx]} />;
}

// The prose rules sit on the inner element: `sx` on this part then cannot
// replace them, because StyleX merges a property with all its conditions.
function MessageContent({ sx: overrideSx, children, ...props }: MessagePartProps) {
  return (
    <div data-message-content="" {...props} className={cx(props, styles.content, overrideSx)}>
      <div {...stylex.props(prose.root)}>{children}</div>
    </div>
  );
}

function MessageFooter({ sx: overrideSx, ...props }: MessagePartProps) {
  return <div {...props} className={cx(props, styles.footer, overrideSx)} />;
}

export const Message = {
  Root: MessageRoot,
  Avatar: MessageAvatar,
  Content: MessageContent,
  Footer: MessageFooter,
  Actions: MessageActions,
  Action: MessageAction,
  CopyAction: MessageCopyAction,
};

export type { MessageFrom, MessageRootProps, MessageAvatarProps };
