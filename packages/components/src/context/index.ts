import { Context } from './context';

export { Context };
export type {
  ContextLabels,
  ContextRootProps,
  ContextTriggerProps,
  ContextContentProps,
  ContextPartProps,
  ContextBodyProps,
  ContextUsageProps,
} from './context';

// RSC cannot read `Context.Root` from a client reference, so each part needs a named export.
export const ContextRoot: typeof Context.Root = Context.Root;
export const ContextTrigger: typeof Context.Trigger = Context.Trigger;
export const ContextContent: typeof Context.Content = Context.Content;
export const ContextHeader: typeof Context.Header = Context.Header;
export const ContextBody: typeof Context.Body = Context.Body;
export const ContextFooter: typeof Context.Footer = Context.Footer;
export const ContextUsage: typeof Context.Usage = Context.Usage;
