import { CodeBlock } from './code-block';

export { CodeBlock };
export type {
  CodeBlockSize,
  CodeBlockLineVariant,
  CodeBlockRootProps,
  CodeBlockContentProps,
  CodeBlockLineProps,
} from './code-block';

// The entry ships as a client module, because the folder holds a client part.
// RSC cannot read `CodeBlock.Root` from a client reference, so each part needs a named export.
export const CodeBlockRoot: typeof CodeBlock.Root = CodeBlock.Root;
export const CodeBlockHeader: typeof CodeBlock.Header = CodeBlock.Header;
export const CodeBlockTitle: typeof CodeBlock.Title = CodeBlock.Title;
export const CodeBlockActions: typeof CodeBlock.Actions = CodeBlock.Actions;
export const CodeBlockCopyButton: typeof CodeBlock.CopyButton = CodeBlock.CopyButton;
export const CodeBlockContent: typeof CodeBlock.Content = CodeBlock.Content;
export const CodeBlockLine: typeof CodeBlock.Line = CodeBlock.Line;
