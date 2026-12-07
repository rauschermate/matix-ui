'use client';

import {
  createContext,
  useContext,
  useId,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Collapsible } from '../collapsible/collapsible';
import { Trace, type TraceStatus } from '../trace/trace';
import { styles as traceStyles } from '../trace/trace.styles';
import { CodeBlock } from '../code-block/code-block';
import { styles } from './tool.styles';
import { formatValue } from './format-value';
import { cx } from '../_utils/cx';

type ToolState =
  | 'input-streaming'
  | 'input-available'
  | 'approval-requested'
  | 'output-available'
  | 'output-error'
  | 'output-denied';

type ToolLabels = Partial<Record<ToolState, string>>;

type CollapsibleRootProps = ComponentProps<typeof Collapsible.Root>;
type CollapsiblePanelProps = ComponentProps<typeof Collapsible.Panel>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;

interface ToolRootProps extends CollapsibleRootProps {
  /** Where the call is, from the streamed input to the result. */
  state: ToolState;
  sx?: StyleXStyles;
}

interface ToolHeaderProps extends Omit<TraceTriggerProps, 'status' | 'labels' | 'title'> {
  /** The tool name, in a code style. */
  name?: string;
  /** A title for people. Shown in place of `name`. */
  title?: ReactNode;
  /** Replaces the state text, for example to translate it. */
  labels?: ToolLabels;
  /** Replaces the default icon for each state. Size it to `1em`. */
  icon?: ReactNode;
  sx?: StyleXStyles;
}

interface ToolContentProps extends CollapsiblePanelProps {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface ToolSectionProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'className' | 'style' | 'children'
> {
  /** The text above the value. */
  label?: ReactNode;
  /** The code view scrolls when it grows taller than this. A number is in pixels. */
  maxHeight?: number | string;
  sx?: StyleXStyles;
}

interface ToolInputProps extends ToolSectionProps {
  /** The arguments. An object shows as formatted JSON, a string as it is. */
  input?: unknown;
}

interface ToolOutputProps extends ToolSectionProps {
  /** The result. An object shows as formatted JSON, a string as it is. */
  output?: unknown;
  /** Shown in the danger style while the state is `output-error`. */
  errorText?: ReactNode;
  /** The text above the error. */
  errorLabel?: ReactNode;
  /** A custom view of the result, in place of `output`. */
  children?: ReactNode;
}

const statuses: Record<ToolState, TraceStatus> = {
  'input-streaming': 'running',
  'input-available': 'running',
  'approval-requested': 'pending',
  'output-available': 'done',
  'output-error': 'error',
  'output-denied': 'skipped',
};

const defaultLabels: Record<ToolState, string> = {
  'input-streaming': 'Preparing',
  'input-available': 'Running',
  'approval-requested': 'Needs approval',
  'output-available': 'Completed',
  'output-error': 'Failed',
  'output-denied': 'Denied',
};

const MAX_HEIGHT = 320;

// Context, not a CSS attribute on the root: an ancestor selector also matches
// a Tool or a Trace in the output, and only Context finds the nearest root.
const StateContext = createContext<ToolState>('input-available');

// Base UI reads `defaultOpen` only on mount. A state that becomes
// `approval-requested` later must still open the panel, so the root keeps the
// open state and the state it last saw.
function ToolRoot({
  state,
  defaultOpen,
  open,
  onOpenChange,
  sx: overrideSx,
  ...props
}: ToolRootProps) {
  const [seen, setSeen] = useState({
    state,
    open: defaultOpen ?? state === 'approval-requested',
  });
  let shown = seen.open;
  if (seen.state !== state) {
    shown ||= state === 'approval-requested';
    setSeen({ state, open: shown });
  }

  return (
    <StateContext.Provider value={state}>
      <Collapsible.Root
        data-state={state}
        {...props}
        open={open ?? shown}
        onOpenChange={(next, details) => {
          setSeen((current) => ({ ...current, open: next }));
          onOpenChange?.(next, details);
        }}
        sx={[styles.root, overrideSx]}
      />
    </StateContext.Provider>
  );
}

// The visible state text is hidden from assistive technology: Trace already
// reads the same text before the name.
function ToolHeader({ name, title, labels, icon, ...props }: ToolHeaderProps) {
  const state = useContext(StateContext);
  const status = statuses[state];
  const text = labels?.[state] ?? defaultLabels[state];
  return (
    <Trace.Trigger status={status} labels={{ [status]: text }} data-state={state} {...props}>
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>
        {title ?? <code {...stylex.props(styles.name)}>{name}</code>}
        <span aria-hidden="true" {...stylex.props(styles.stateText)}>
          {text}
        </span>
      </Trace.Title>
    </Trace.Trigger>
  );
}

function ToolContent({ sx: overrideSx, children, ...props }: ToolContentProps) {
  return (
    <Collapsible.Panel {...props} sx={overrideSx}>
      <div {...stylex.props(traceStyles.list, styles.content)}>{children}</div>
    </Collapsible.Panel>
  );
}

function Code({
  id,
  value,
  maxHeight,
}: {
  id: string;
  value: unknown;
  maxHeight: number | string;
}) {
  return (
    <CodeBlock.Root size="sm">
      <CodeBlock.Content wrap maxHeight={maxHeight} aria-labelledby={id}>
        {formatValue(value)}
      </CodeBlock.Content>
    </CodeBlock.Root>
  );
}

function ToolInput({
  input,
  label = 'Parameters',
  maxHeight = MAX_HEIGHT,
  sx: overrideSx,
  ...props
}: ToolInputProps) {
  const id = useId();
  if (input === undefined) return null;
  return (
    <div {...props} className={cx(props, styles.section, overrideSx)}>
      <div id={id} {...stylex.props(styles.label)}>
        {label}
      </div>
      <Code id={id} value={input} maxHeight={maxHeight} />
    </div>
  );
}

function ToolOutput({
  output,
  errorText,
  label = 'Result',
  errorLabel = 'Error',
  maxHeight = MAX_HEIGHT,
  children,
  sx: overrideSx,
  ...props
}: ToolOutputProps) {
  const id = useId();
  const failed = useContext(StateContext) === 'output-error';
  if (failed ? errorText == null : children == null && output === undefined) return null;
  return (
    <div {...props} className={cx(props, styles.section, overrideSx)}>
      <div id={id} {...stylex.props(styles.label)}>
        {failed ? errorLabel : label}
      </div>
      {failed ? (
        <div {...stylex.props(styles.error)}>{errorText}</div>
      ) : (
        (children ?? <Code id={id} value={output} maxHeight={maxHeight} />)
      )}
    </div>
  );
}

export const Tool = {
  Root: ToolRoot,
  Header: ToolHeader,
  Content: ToolContent,
  Input: ToolInput,
  Output: ToolOutput,
};

export type { ToolState, ToolLabels };
