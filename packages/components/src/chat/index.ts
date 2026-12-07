import { Chat } from './chat';

export { Chat };
export type {
  ChatActions,
  ChatRootProps,
  ChatContentProps,
  ChatEmptyStateProps,
  ChatScrollButtonProps,
} from './chat';

// RSC cannot read `Chat.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const ChatRoot: typeof Chat.Root = Chat.Root;
export const ChatViewport: typeof Chat.Viewport = Chat.Viewport;
export const ChatContent: typeof Chat.Content = Chat.Content;
export const ChatItem: typeof Chat.Item = Chat.Item;
export const ChatEmptyState: typeof Chat.EmptyState = Chat.EmptyState;
export const ChatScrollButton: typeof Chat.ScrollButton = Chat.ScrollButton;
