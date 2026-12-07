import { Message } from './message';

export { Message };
export type { MessageFrom, MessageRootProps, MessageAvatarProps } from './message';

// The entry ships as a client module, because the folder holds a client part.
// RSC cannot read `Message.Root` from a client reference, so each part needs a named export.
export const MessageRoot: typeof Message.Root = Message.Root;
export const MessageAvatar: typeof Message.Avatar = Message.Avatar;
export const MessageContent: typeof Message.Content = Message.Content;
export const MessageFooter: typeof Message.Footer = Message.Footer;
export const MessageActions: typeof Message.Actions = Message.Actions;
export const MessageAction: typeof Message.Action = Message.Action;
export const MessageCopyAction: typeof Message.CopyAction = Message.CopyAction;
