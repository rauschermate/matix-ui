'use client';

import {
  createContext,
  useContext,
  useState,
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
import { styles } from './terminal.styles';
import { cleanOutput } from './clean-output';
import { cx } from '../_utils/cx';

type RunStatus = 'running' | 'done' | 'error';

interface TerminalLabels {
  /** The status text while `streaming`. Default: "Running". */
  running?: string;
  /** The status text after an exit code of 0, or with no exit code. Default: "Done". */
  done?: string;
  /** The status text after an exit code that is not 0. Default: "Exit code 1". */
  exitCode?: (code: number) => string;
}

type CollapsibleRootProps = ComponentProps<typeof Collapsible.Root>;
type CollapsiblePanelProps = ComponentProps<typeof Collapsible.Panel>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;
type CopyButtonProps = ComponentProps<typeof CodeBlock.CopyButton>;

interface TerminalRootProps extends CollapsibleRootProps {
  /** The output of the command. ANSI escape codes are removed. */
  output?: string;
  /** The command still runs. The status is `running`, and a cursor blinks after the output. */
  streaming?: boolean;
  /** The exit code. A code that is not 0 sets the error status. */
  exitCode?: number | null;
  /** The output keeps the last line in view while the reader is at the end. */
  autoScroll?: boolean;
  sx?: StyleXStyles;
}

interface TerminalHeaderProps extends Omit<TraceTriggerProps, 'status' | 'labels'> {
  /** Replaces the status text, for example to translate it. */
  labels?: TerminalLabels;
  /** Replaces the default icon for each status. Size it to `1em`. */
  icon?: ReactNode;
  sx?: StyleXStyles;
}

interface TerminalTitleProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  /** The mark before the command. */
  prompt?: ReactNode;
  sx?: StyleXStyles;
}

interface TerminalPartProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface TerminalContentProps extends Omit<CollapsiblePanelProps, 'children'> {
  /** The accessible name of the output region. */
  label?: string;
  /** The output scrolls when it grows taller than this. A number is in pixels. */
  maxHeight?: number | string;
  sx?: StyleXStyles;
}

interface TerminalState {
  output: string;
  streaming: boolean;
  autoScroll: boolean;
  status: RunStatus;
  code: number;
  text: string;
}

const MAX_HEIGHT = 320;

const statusText = (status: RunStatus, code: number, labels?: TerminalLabels) =>
  status === 'error'
    ? (labels?.exitCode?.(code) ?? `Exit code ${code}`)
    : status === 'running'
      ? (labels?.running ?? 'Running')
      : (labels?.done ?? 'Done');

// Context, not a CSS attribute: a Trace or a Terminal in the output must not
// read the status of this one.
const TerminalContext = createContext<TerminalState>({
  output: '',
  streaming: false,
  autoScroll: true,
  status: 'done',
  code: 0,
  text: 'Done',
});

// Base UI reads `defaultOpen` only on mount. The panel must still open when
// the first output arrives, so the root keeps the open state.
function TerminalRoot({
  output = '',
  streaming = false,
  exitCode,
  autoScroll = true,
  defaultOpen,
  open,
  onOpenChange,
  sx: overrideSx,
  ...props
}: TerminalRootProps) {
  const filled = output !== '';
  const [seen, setSeen] = useState({ filled, open: defaultOpen ?? filled });
  let shown = seen.open;
  if (seen.filled !== filled) {
    shown ||= filled;
    setSeen({ filled, open: shown });
  }

  const code = exitCode ?? 0;
  const status: RunStatus = streaming ? 'running' : code !== 0 ? 'error' : 'done';
  const state = {
    output: cleanOutput(output),
    streaming,
    autoScroll,
    status,
    code,
    text: statusText(status, code),
  };

  return (
    <TerminalContext.Provider value={state}>
      <Collapsible.Root
        data-status={status}
        {...props}
        open={open ?? shown}
        onOpenChange={(next, details) => {
          setSeen((current) => ({ ...current, open: next }));
          onOpenChange?.(next, details);
        }}
        sx={[styles.root, overrideSx]}
      />
    </TerminalContext.Provider>
  );
}

// Trace reads the status text before the command, so the visible copy in
// Terminal.Status is hidden from assistive technology.
function TerminalHeader({ labels, icon, sx: overrideSx, children, ...props }: TerminalHeaderProps) {
  const state = useContext(TerminalContext);
  const { status } = state;
  const text = statusText(status, state.code, labels);
  return (
    <TerminalContext.Provider value={{ ...state, text }}>
      <Trace.Trigger
        status={status}
        labels={{ [status]: text }}
        {...props}
        sx={[styles.header, overrideSx]}
      >
        <Trace.Icon>{icon}</Trace.Icon>
        <Trace.Title>{children}</Trace.Title>
      </Trace.Trigger>
    </TerminalContext.Provider>
  );
}

function TerminalTitle({ prompt = '$', sx: overrideSx, children, ...props }: TerminalTitleProps) {
  return (
    <code {...props} className={cx(props, styles.title, overrideSx)}>
      <span aria-hidden="true" {...stylex.props(styles.prompt)}>
        {prompt}
      </span>
      {children}
    </code>
  );
}

function TerminalStatus({ sx: overrideSx, children, ...props }: TerminalPartProps) {
  const { text } = useContext(TerminalContext);
  return (
    <span aria-hidden="true" {...props} className={cx(props, styles.status, overrideSx)}>
      {children ?? text}
    </span>
  );
}

function TerminalActions({ sx: overrideSx, ...props }: TerminalPartProps) {
  return <div {...props} className={cx(props, styles.actions, overrideSx)} />;
}

function TerminalCopyButton({ labels, sx: overrideSx, ...props }: CopyButtonProps) {
  const { output } = useContext(TerminalContext);
  return (
    <CodeBlock.CopyButton
      value={output}
      labels={{ copy: 'Copy output', ...labels }}
      {...props}
      sx={[styles.copyButton, overrideSx]}
    />
  );
}

function TerminalContent({
  label = 'Output',
  maxHeight = MAX_HEIGHT,
  sx: overrideSx,
  ...props
}: TerminalContentProps) {
  const { output, streaming, autoScroll } = useContext(TerminalContext);
  if (output === '' && !streaming) return null;
  // While the command runs, a trailing newline starts the line of the cursor.
  const lines = (streaming ? output : output.replace(/\n$/, '')).split('\n');
  const last = lines.length - 1;

  return (
    <Collapsible.Panel {...props} sx={[styles.panel, overrideSx]}>
      <div {...stylex.props(traceStyles.list)}>
        <CodeBlock.Root size="sm">
          <CodeBlock.Content
            wrap
            maxHeight={maxHeight}
            aria-label={label}
            sx={autoScroll && styles.follow}
          >
            {lines.map((line, i) => (
              <CodeBlock.Line key={i}>
                {line}
                {streaming && i === last && (
                  <span aria-hidden="true" {...stylex.props(styles.cursor)} />
                )}
              </CodeBlock.Line>
            ))}
          </CodeBlock.Content>
        </CodeBlock.Root>
      </div>
    </Collapsible.Panel>
  );
}

export const Terminal = {
  Root: TerminalRoot,
  Header: TerminalHeader,
  Title: TerminalTitle,
  Status: TerminalStatus,
  Actions: TerminalActions,
  CopyButton: TerminalCopyButton,
  Content: TerminalContent,
};

export type {
  TerminalLabels,
  TerminalRootProps,
  TerminalHeaderProps,
  TerminalTitleProps,
  TerminalContentProps,
};
