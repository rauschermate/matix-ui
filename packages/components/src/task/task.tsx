'use client';

import { createContext, useContext } from 'react';
import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Trace } from '../trace/trace';
import { useOpenWhen } from '../trace/open-when';
import { strokeClass } from '../_icons/icons.styles';
import { styles } from './task.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type TaskStatus = 'pending' | 'running' | 'done' | 'error';

type TaskLabels = Partial<Record<TaskStatus, string>>;

type TraceCollapsibleProps = ComponentProps<typeof Trace.Collapsible>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;
type TraceContentProps = ComponentProps<typeof Trace.Content>;
type TraceLineProps = ComponentProps<typeof Trace.Line>;

interface TaskRootProps extends TraceCollapsibleProps {
  /** The state of the task. The trigger shows it, and `running` opens the panel. */
  status?: TaskStatus;
}

interface TaskTriggerProps extends Omit<TraceTriggerProps, 'status' | 'labels' | 'title'> {
  /** What the task does. It shimmers while the task runs. */
  title?: ReactNode;
  /** Replaces the status text that screen readers announce. */
  labels?: TaskLabels;
  /** A custom icon in place of the default icon for each status. Size it to `1em`. */
  icon?: ReactNode;
}

type TaskContentProps = TraceContentProps;

interface TaskItemProps extends Omit<TraceLineProps, 'status' | 'labels'> {
  /** The state of this piece of work. Without a status, the line is neutral. */
  status?: TaskStatus;
  /** Replaces the status text that screen readers announce. */
  labels?: TaskLabels;
  /** A custom icon in place of the default icon for each status. Size it to `1em`. */
  icon?: ReactNode;
  /** The text of the line. It can hold a `Task.ItemFile`. */
  children?: ReactNode;
}

interface TaskItemFileProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> {
  /** An icon before the name, for example the icon of the file type. Size it to `1em`. */
  icon?: ReactNode;
  /** The file name or path. */
  children?: ReactNode;
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

const StatusContext = createContext<TaskStatus | undefined>(undefined);

function TaskRoot({ status, open, defaultOpen, onOpenChange, ...props }: TaskRootProps) {
  const [shown, setShown] = useOpenWhen(status === 'running', defaultOpen);

  return (
    <StatusContext.Provider value={status}>
      <Trace.Collapsible
        role={undefined}
        {...props}
        open={open ?? shown}
        onOpenChange={(next, details) => {
          setShown(next);
          onOpenChange?.(next, details);
        }}
      />
    </StatusContext.Provider>
  );
}

function TaskTrigger({ title, labels, icon, children, ...props }: TaskTriggerProps) {
  const status = useContext(StatusContext);
  return (
    <Trace.Trigger status={status} labels={labels} {...props}>
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>{title ?? children}</Trace.Title>
    </Trace.Trigger>
  );
}

function TaskContent(props: TaskContentProps) {
  return <Trace.Content {...props} />;
}

function TaskItem({ icon, children, ...props }: TaskItemProps) {
  return (
    <Trace.Line {...props}>
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>{children}</Trace.Title>
    </Trace.Line>
  );
}

const FILE = 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5';

function TaskItemFile({ icon, children, sx: overrideSx, ...props }: TaskItemFileProps) {
  return (
    <span {...props} className={cx(props, styles.file, overrideSx)}>
      <span aria-hidden="true" {...stylex.props(styles.fileIcon)}>
        {icon ?? (
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={strokeClass}
          >
            <path d={FILE} />
          </svg>
        )}
      </span>
      <code {...stylex.props(styles.fileName)}>{children}</code>
    </span>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Task = {
  Root: TaskRoot,
  Trigger: TaskTrigger,
  Content: TaskContent,
  Item: TaskItem,
  ItemFile: TaskItemFile,
};

export type {
  TaskStatus,
  TaskLabels,
  TaskRootProps,
  TaskTriggerProps,
  TaskContentProps,
  TaskItemProps,
  TaskItemFileProps,
};
