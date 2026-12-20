import { Terminal } from './terminal';

export { Terminal };
export type {
  TerminalLabels,
  TerminalRootProps,
  TerminalHeaderProps,
  TerminalTitleProps,
  TerminalContentProps,
} from './terminal';

// RSC cannot read `Terminal.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const TerminalRoot: typeof Terminal.Root = Terminal.Root;
export const TerminalHeader: typeof Terminal.Header = Terminal.Header;
export const TerminalTitle: typeof Terminal.Title = Terminal.Title;
export const TerminalStatus: typeof Terminal.Status = Terminal.Status;
export const TerminalActions: typeof Terminal.Actions = Terminal.Actions;
export const TerminalCopyButton: typeof Terminal.CopyButton = Terminal.CopyButton;
export const TerminalContent: typeof Terminal.Content = Terminal.Content;
