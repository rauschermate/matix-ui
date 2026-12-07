// No "use client": only CodeBlock.CopyButton needs the browser. The build still
// ships the entry as a client module, because the folder holds a client file.

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Children, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { styles, START, DIGITS, MAX_HEIGHT } from './code-block.styles';
import { CodeBlockCopyButton } from './code-block-copy-button';
import { cx } from '../_utils/cx';

type CodeBlockSize = 'default' | 'sm';
type CodeBlockLineVariant = 'added' | 'removed' | 'highlighted';

interface CodeBlockRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** Sets the text size and spacing of every part. */
  size?: CodeBlockSize;
  sx?: StyleXStyles;
}

interface CodeBlockPartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface CodeBlockTitleProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface CodeBlockContentProps extends Omit<
  HTMLAttributes<HTMLPreElement>,
  'className' | 'style' | 'children'
> {
  /**
   * A string renders one `CodeBlock.Line` per line. Anything else renders as
   * it is: highlighted spans, or `CodeBlock.Line` elements.
   */
  children?: ReactNode;
  /** Wraps long lines. Without it, long lines scroll on the inline axis. */
  wrap?: boolean;
  /** Shows a line number before each `CodeBlock.Line`. */
  lineNumbers?: boolean;
  /** The number of the first line. */
  startLine?: number;
  /** The block scrolls when it grows taller than this. A number is in pixels. */
  maxHeight?: number | string;
  sx?: StyleXStyles;
}

interface CodeBlockLineProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  /** `added` and `removed` show a `+` or `-` marker; `highlighted` marks a focus line. */
  variant?: CodeBlockLineVariant;
  children?: ReactNode;
  sx?: StyleXStyles;
}

function CodeBlockRoot({ size = 'default', sx: overrideSx, ...props }: CodeBlockRootProps) {
  return (
    <div
      data-code-block=""
      {...props}
      className={cx(props, styles.root, size === 'sm' && styles.rootSm, overrideSx)}
    />
  );
}

function CodeBlockHeader({ sx: overrideSx, ...props }: CodeBlockPartProps) {
  return <div {...props} className={cx(props, styles.header, overrideSx)} />;
}

function CodeBlockTitle({ sx: overrideSx, ...props }: CodeBlockTitleProps) {
  return <span {...props} className={cx(props, styles.title, overrideSx)} />;
}

function CodeBlockActions({ sx: overrideSx, ...props }: CodeBlockPartProps) {
  return <div {...props} className={cx(props, styles.actions, overrideSx)} />;
}

// The element carries the meaning for assistive tech; the marker carries it visually.
const lineElements = { added: 'ins', removed: 'del', highlighted: 'mark' } as const;

function CodeBlockLine({ variant, children, sx: overrideSx, ...props }: CodeBlockLineProps) {
  const Element = variant ? lineElements[variant] : 'span';
  return (
    <Element
      data-variant={variant}
      {...props}
      className={cx(props, styles.line, variant && styles[variant], overrideSx)}
    >
      <span {...stylex.props(styles.lineText)}>{children}</span>
      {/* Keeps line breaks in the copied text. A flex container does not render it. */}
      {'\n'}
    </Element>
  );
}

function CodeBlockContent({
  children,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  maxHeight,
  sx: overrideSx,
  ...props
}: CodeBlockContentProps) {
  const lines = typeof children === 'string' ? children.replace(/\r?\n$/, '').split(/\r?\n/) : null;
  const first = Math.trunc(startLine);
  const lineCount = lines ? lines.length : Children.count(children);
  const scrollable = !wrap || maxHeight != null;

  const vars: Record<string, string> = {};
  if (first !== 1) vars[START] = String(first - 1);
  if (lineNumbers) vars[DIGITS] = String(Math.max(2, String(first + lineCount - 1).length));
  if (maxHeight != null) {
    vars[MAX_HEIGHT] = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;
  }

  // A region that scrolls must take focus, so keyboard users can scroll it.
  const focus = scrollable
    ? {
        tabIndex: 0,
        role: 'region',
        ...(props['aria-labelledby'] ? null : { 'aria-label': 'Code' }),
      }
    : null;

  return (
    <pre
      dir="ltr"
      {...focus}
      {...props}
      style={Object.keys(vars).length > 0 ? (vars as CSSProperties) : undefined}
      className={cx(
        props,
        styles.content,
        wrap && styles.contentWrap,
        lineNumbers && styles.lineNumbers,
        overrideSx,
      )}
    >
      <code data-code-block-content="" {...stylex.props(styles.code, wrap && styles.codeWrap)}>
        {lines ? lines.map((line, i) => <CodeBlockLine key={i}>{line}</CodeBlockLine>) : children}
      </code>
    </pre>
  );
}

export const CodeBlock = {
  Root: CodeBlockRoot,
  Header: CodeBlockHeader,
  Title: CodeBlockTitle,
  Actions: CodeBlockActions,
  CopyButton: CodeBlockCopyButton,
  Content: CodeBlockContent,
  Line: CodeBlockLine,
};

export type {
  CodeBlockSize,
  CodeBlockLineVariant,
  CodeBlockRootProps,
  CodeBlockContentProps,
  CodeBlockLineProps,
};
