'use client';

import {
  createContext,
  useContext,
  useMemo,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Collapsible } from '../collapsible/collapsible';
import { Trace } from '../trace/trace';
import { styles as traceStyles } from '../trace/trace.styles';
import { CodeBlock } from '../code-block/code-block';
import { styles } from './stack-trace.styles';
import { parseStack, type ParsedStack, type StackFrame } from './parse-stack';
import { cx } from '../_utils/cx';

type OnFilePathClick = (path: string, line?: number, column?: number) => void;

type CollapsibleRootProps = ComponentProps<typeof Collapsible.Root>;
type CollapsiblePanelProps = ComponentProps<typeof Collapsible.Panel>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;
type CopyButtonProps = ComponentProps<typeof CodeBlock.CopyButton>;

interface StackTraceRootProps extends CollapsibleRootProps {
  /** The stack trace as text, for example `error.stack`. */
  trace: string;
  /** Makes the file path of each frame a button. */
  onFilePathClick?: OnFilePathClick;
  sx?: StyleXStyles;
}

interface StackTraceHeaderProps extends Omit<TraceTriggerProps, 'status' | 'labels'> {
  /** Replaces the default error icon. Size it to `1em`. */
  icon?: ReactNode;
  sx?: StyleXStyles;
}

interface StackTracePartProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface StackTraceContentProps extends CollapsiblePanelProps {
  sx?: StyleXStyles;
}

interface StackTraceFramesProps extends Omit<
  HTMLAttributes<HTMLOListElement>,
  'className' | 'style' | 'children'
> {
  /** Collapses each run of internal frames into one line that opens. */
  collapseInternal?: boolean;
  /** Replaces the text of a collapsed run, for example to translate it. */
  labels?: { internalFrames?: (count: number) => string };
  sx?: StyleXStyles;
}

interface StackTraceState extends ParsedStack {
  raw: string;
  onFilePathClick?: OnFilePathClick;
}

const MIN_RUN = 2;

const internalFrames = (count: number) => `${count} internal frame${count === 1 ? '' : 's'}`;

const StackTraceContext = createContext<StackTraceState>({ raw: '', message: '', frames: [] });

function StackTraceRoot({ trace, onFilePathClick, sx: overrideSx, ...props }: StackTraceRootProps) {
  const parsed = useMemo(() => parseStack(trace), [trace]);
  return (
    <StackTraceContext.Provider value={{ ...parsed, raw: trace, onFilePathClick }}>
      <Collapsible.Root {...props} sx={[styles.root, overrideSx]} />
    </StackTraceContext.Provider>
  );
}

// The error type says that this is an error, so the line skips the hidden
// status text of Trace.
function StackTraceHeader({ icon, sx: overrideSx, children, ...props }: StackTraceHeaderProps) {
  return (
    <Trace.Trigger data-status="error" {...props} sx={[styles.header, overrideSx]}>
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>{children ?? <StackTraceError />}</Trace.Title>
    </Trace.Trigger>
  );
}

function StackTraceError({ sx: overrideSx, children, ...props }: StackTracePartProps) {
  const { type } = useContext(StackTraceContext);
  return (
    <span {...props} className={cx(props, styles.error, overrideSx)}>
      {children ?? (
        <>
          {type && (
            <>
              <StackTraceErrorType />
              {': '}
            </>
          )}
          <StackTraceErrorMessage />
        </>
      )}
    </span>
  );
}

function StackTraceErrorType({ sx: overrideSx, children, ...props }: StackTracePartProps) {
  const { type } = useContext(StackTraceContext);
  return (
    <span {...props} className={cx(props, styles.type, overrideSx)}>
      {children ?? type}
    </span>
  );
}

function StackTraceErrorMessage({ sx: overrideSx, children, ...props }: StackTracePartProps) {
  const { message } = useContext(StackTraceContext);
  return (
    <span {...props} className={cx(props, overrideSx)}>
      {children ?? message}
    </span>
  );
}

function StackTraceContent({ sx: overrideSx, children, ...props }: StackTraceContentProps) {
  return (
    <Collapsible.Panel {...props} sx={[styles.panel, overrideSx]}>
      <div {...stylex.props(traceStyles.list)}>{children ?? <StackTraceFrames />}</div>
    </Collapsible.Panel>
  );
}

function Frame({ frame, onClick }: { frame: StackFrame; onClick?: OnFilePathClick }) {
  if (!frame.parsed) return <li {...stylex.props(styles.frame, styles.raw)}>{frame.raw}</li>;
  const { fn, file = '', line, column } = frame;
  const position =
    line === undefined ? file : `${file}:${line}${column === undefined ? '' : `:${column}`}`;
  return (
    <li {...stylex.props(styles.frame, frame.internal && styles.internal)}>
      {frame.async && <span {...stylex.props(styles.muted)}>async </span>}
      {fn && <span {...stylex.props(styles.fn)}>{fn} </span>}
      {onClick && line !== undefined ? (
        <button
          type="button"
          onClick={() => onClick(file, line, column)}
          {...stylex.props(styles.link)}
        >
          {position}
        </button>
      ) : (
        <span>{position}</span>
      )}
    </li>
  );
}

type Entry = StackFrame | StackFrame[];

function group(frames: StackFrame[], collapse: boolean): Entry[] {
  const entries: Entry[] = [];
  let run: StackFrame[] = [];
  const flush = () => {
    if (run.length >= MIN_RUN) entries.push(run);
    else entries.push(...run);
    run = [];
  };
  for (const frame of frames) {
    if (collapse && frame.parsed && frame.internal) {
      run.push(frame);
      continue;
    }
    flush();
    entries.push(frame);
  }
  flush();
  return entries;
}

function StackTraceFrames({
  collapseInternal = true,
  labels,
  sx: overrideSx,
  ...props
}: StackTraceFramesProps) {
  const { frames, onFilePathClick } = useContext(StackTraceContext);
  const entries = group(frames, collapseInternal);
  return (
    <ol {...props} className={cx(props, styles.frames, overrideSx)}>
      {entries.map((entry, i) =>
        Array.isArray(entry) ? (
          <li key={i}>
            <Collapsible.Root>
              <Collapsible.Trigger
                render={<button type="button" />}
                sx={[styles.frame, styles.link, styles.internal, styles.run]}
              >
                {(labels?.internalFrames ?? internalFrames)(entry.length)}
              </Collapsible.Trigger>
              <Collapsible.Panel>
                <ol {...stylex.props(styles.frames)}>
                  {entry.map((frame, j) => (
                    <Frame key={j} frame={frame} onClick={onFilePathClick} />
                  ))}
                </ol>
              </Collapsible.Panel>
            </Collapsible.Root>
          </li>
        ) : (
          <Frame key={i} frame={entry} onClick={onFilePathClick} />
        ),
      )}
    </ol>
  );
}

function StackTraceCopyButton({ labels, sx: overrideSx, ...props }: CopyButtonProps) {
  const { raw } = useContext(StackTraceContext);
  return (
    <CodeBlock.CopyButton
      value={raw}
      labels={{ copy: 'Copy stack trace', ...labels }}
      {...props}
      sx={[styles.copyButton, overrideSx]}
    />
  );
}

export const StackTrace = {
  Root: StackTraceRoot,
  Header: StackTraceHeader,
  Error: StackTraceError,
  ErrorType: StackTraceErrorType,
  ErrorMessage: StackTraceErrorMessage,
  Content: StackTraceContent,
  Frames: StackTraceFrames,
  CopyButton: StackTraceCopyButton,
};

export type {
  OnFilePathClick,
  StackTraceRootProps,
  StackTraceHeaderProps,
  StackTraceContentProps,
  StackTraceFramesProps,
};
