'use client';

import {
  createContext,
  useContext,
  useId,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Collapsible } from '../collapsible/collapsible';
import { Trace } from '../trace/trace';
import { styles as traceStyles } from '../trace/trace.styles';
import { runningStyles } from '../shimmer/shimmer.styles';
import { Badge } from '../badge/badge';
import { CodeBlock } from '../code-block/code-block';
import { formatValue } from '../tool/format-value';
import { styles as toolStyles } from '../tool/tool.styles';
import { styles } from './subagent.styles';
import { cx } from '../_utils/cx';
import { formatDuration } from '../_utils/format-duration';

type SubagentStatus = 'pending' | 'running' | 'done' | 'error';

type SubagentLabels = Partial<Record<SubagentStatus, string>>;

type CollapsibleRootProps = ComponentProps<typeof Collapsible.Root>;
type CollapsiblePanelProps = ComponentProps<typeof Collapsible.Panel>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;
type TraceLineProps = ComponentProps<typeof Trace.Line>;

interface SubagentRootProps extends CollapsibleRootProps {
  /** Where the run is. */
  status: SubagentStatus;
  sx?: StyleXStyles;
}

interface SubagentTriggerProps extends Omit<
  TraceTriggerProps,
  'status' | 'labels' | 'children' | 'name'
> {
  /** The name of the subagent. */
  name: ReactNode;
  /** The model that runs the subagent, in a badge. */
  model?: ReactNode;
  /** How long the run took, in milliseconds. It shows under the name, for example "14s". */
  duration?: number;
  /** Replaces the status text that screen readers announce, for example to translate it. */
  labels?: SubagentLabels;
  /** Replaces the default icon for each status. Size it to `1em`. */
  icon?: ReactNode;
  sx?: StyleXStyles;
}

interface SubagentContentProps extends CollapsiblePanelProps {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface SubagentSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  /** The text above the section. */
  label?: ReactNode;
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface SubagentToolProps extends Omit<TraceLineProps, 'status' | 'labels' | 'children'> {
  /** The tool name, in a code style. */
  name: string;
  status?: SubagentStatus;
  labels?: SubagentLabels;
  /** A short text under the name, for example the arguments. */
  children?: ReactNode;
  sx?: StyleXStyles;
}

interface SubagentOutputProps extends SubagentSectionProps {
  /** The result. An object shows as formatted JSON, a string as it is. */
  output?: unknown;
  /** Shown in the danger style while the status is `error`. */
  errorText?: ReactNode;
  /** The text above the error. */
  errorLabel?: ReactNode;
  /** The code view scrolls when it grows taller than this. A number is in pixels. */
  maxHeight?: number | string;
}

// Context, not a CSS attribute on the root: an ancestor `data-status` would
// also reach the tool lines and a Tool in the content.
const StatusContext = createContext<SubagentStatus>('pending');

function SubagentRoot({ status, sx: overrideSx, ...props }: SubagentRootProps) {
  return (
    <StatusContext.Provider value={status}>
      <Collapsible.Root
        data-subagent-status={status}
        {...props}
        sx={[toolStyles.root, overrideSx]}
      />
    </StatusContext.Provider>
  );
}

function SubagentTrigger({ name, model, duration, icon, ...props }: SubagentTriggerProps) {
  const status = useContext(StatusContext);
  return (
    <Trace.Trigger status={status} {...props}>
      <Trace.Icon>{icon}</Trace.Icon>
      <span {...stylex.props(traceStyles.title, styles.title)}>
        <span {...stylex.props(styles.name, runningStyles.text)}>{name}</span>
        {model != null && (
          <Badge variant="outline" size="sm">
            {model}
          </Badge>
        )}
      </span>
      {duration != null && <Trace.Description>{formatDuration(duration)}</Trace.Description>}
    </Trace.Trigger>
  );
}

function SubagentContent({ sx: overrideSx, children, ...props }: SubagentContentProps) {
  return (
    <Collapsible.Panel {...props} sx={overrideSx}>
      <div {...stylex.props(traceStyles.list, toolStyles.content)}>{children}</div>
    </Collapsible.Panel>
  );
}

function Section({
  label,
  labelId,
  sx: overrideSx,
  children,
  ...props
}: SubagentSectionProps & { labelId: string }) {
  return (
    <div {...props} {...cx(props, toolStyles.section, overrideSx)}>
      <div id={labelId} {...stylex.props(toolStyles.label)}>
        {label}
      </div>
      {children}
    </div>
  );
}

function SubagentInstructions({
  label = 'Instructions',
  children,
  ...props
}: SubagentSectionProps) {
  const id = useId();
  return (
    <Section {...props} label={label} labelId={id}>
      <div {...stylex.props(styles.instructions)}>{children}</div>
    </Section>
  );
}

function SubagentTools({ label = 'Tools', children, ...props }: SubagentSectionProps) {
  const id = useId();
  return (
    <Section {...props} label={label} labelId={id}>
      <Trace.Root aria-labelledby={id} sx={styles.tools}>
        {children}
      </Trace.Root>
    </Section>
  );
}

function SubagentTool({ name, status, labels, children, ...props }: SubagentToolProps) {
  return (
    <Trace.Line status={status} labels={labels} {...props}>
      <Trace.Icon />
      <Trace.Title>
        <code {...stylex.props(toolStyles.name)}>{name}</code>
      </Trace.Title>
      {children != null && <Trace.Description>{children}</Trace.Description>}
    </Trace.Line>
  );
}

const MAX_HEIGHT = 320;

function SubagentOutput({
  output,
  errorText,
  label = 'Result',
  errorLabel = 'Error',
  maxHeight = MAX_HEIGHT,
  children,
  ...props
}: SubagentOutputProps) {
  const id = useId();
  const failed = useContext(StatusContext) === 'error';
  if (failed ? errorText == null : children == null && output === undefined) return null;
  return (
    <Section {...props} label={failed ? errorLabel : label} labelId={id}>
      {failed ? (
        <div {...stylex.props(toolStyles.error)}>{errorText}</div>
      ) : (
        (children ?? (
          <CodeBlock.Root size="sm">
            <CodeBlock.Content wrap maxHeight={maxHeight} aria-labelledby={id}>
              {formatValue(output)}
            </CodeBlock.Content>
          </CodeBlock.Root>
        ))
      )}
    </Section>
  );
}

export const Subagent = {
  Root: SubagentRoot,
  Trigger: SubagentTrigger,
  Content: SubagentContent,
  Instructions: SubagentInstructions,
  Tools: SubagentTools,
  Tool: SubagentTool,
  Output: SubagentOutput,
};

export type { SubagentStatus, SubagentLabels };
