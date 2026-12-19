import { StackTrace } from './stack-trace';

export { StackTrace };
export { parseStack } from './parse-stack';
export type { ParsedStack, StackFrame } from './parse-stack';
export type {
  OnFilePathClick,
  StackTraceRootProps,
  StackTraceTriggerProps,
  StackTraceContentProps,
  StackTraceFramesProps,
} from './stack-trace';

// RSC cannot read `StackTrace.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const StackTraceRoot: typeof StackTrace.Root = StackTrace.Root;
export const StackTraceTrigger: typeof StackTrace.Trigger = StackTrace.Trigger;
export const StackTraceError: typeof StackTrace.Error = StackTrace.Error;
export const StackTraceErrorType: typeof StackTrace.ErrorType = StackTrace.ErrorType;
export const StackTraceErrorMessage: typeof StackTrace.ErrorMessage = StackTrace.ErrorMessage;
export const StackTraceContent: typeof StackTrace.Content = StackTrace.Content;
export const StackTraceFrames: typeof StackTrace.Frames = StackTrace.Frames;
export const StackTraceCopyButton: typeof StackTrace.CopyButton = StackTrace.CopyButton;
