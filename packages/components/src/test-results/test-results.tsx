'use client';

import {
  createContext,
  useContext,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Trace, type TraceStatus } from '../trace/trace';
import { rowMarker } from '../trace/trace.styles';
import { CodeBlock } from '../code-block/code-block';
import { styles as hidden } from '../visually-hidden/visually-hidden.styles';
import { styles } from './test-results.styles';
import { cx } from '../_utils/cx';

type TestStatus = 'passed' | 'failed' | 'skipped' | 'running' | 'pending';

type TestLabels = Partial<Record<TestStatus, string>>;

interface TestSummary {
  passed: number;
  failed: number;
  skipped?: number;
  /** All tests of the run, with the ones that have not run yet. */
  total?: number;
  /** The run time in milliseconds. */
  duration?: number;
}

type Count = 'passed' | 'failed' | 'skipped';

type DivProps = Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'>;
type TraceCollapsibleProps = ComponentProps<typeof Trace.Collapsible>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;
type TraceContentProps = ComponentProps<typeof Trace.Content>;
type TraceLineProps = ComponentProps<typeof Trace.Line>;

interface TestResultsRootProps extends DivProps {
  /** The counts of the run. */
  summary?: TestSummary;
  sx?: StyleXStyles;
}

interface TestResultsPartProps extends DivProps {
  sx?: StyleXStyles;
}

interface TestResultsSummaryProps extends TestResultsPartProps {
  /** Replaces the word after each count, for example to translate it. */
  labels?: Partial<Record<Count, string>>;
}

interface TestResultsDurationProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'className' | 'style'
> {
  /** The time in milliseconds. Default: the `duration` of the summary. */
  ms?: number;
  sx?: StyleXStyles;
}

interface TestResultsProgressProps extends TestResultsPartProps {
  /** The accessible name of the bar. */
  label?: string;
}

interface TestResultsSuiteProps extends Omit<TraceCollapsibleProps, 'children'> {
  /** The name of the file or the `describe` block. */
  name: ReactNode;
  status: TestStatus;
  children?: ReactNode;
}

interface TestResultsSuiteNameProps extends Omit<TraceTriggerProps, 'status' | 'labels'> {
  /** Replaces the status text that screen readers announce. */
  labels?: TestLabels;
  /** Replaces the default icon for each status. Size it to `1em`. */
  icon?: ReactNode;
}

interface TestResultsTestProps extends Omit<TraceLineProps, 'status' | 'labels'> {
  name: ReactNode;
  status: TestStatus;
  /** The run time in milliseconds. */
  duration?: number;
  /** Replaces the status text that screen readers announce. */
  labels?: TestLabels;
  /** Replaces the default icon for each status. Size it to `1em`. */
  icon?: ReactNode;
}

interface TestResultsErrorProps extends Omit<DivProps, 'children'> {
  /** The assertion message. */
  message?: string;
  /** The stack of the failure. */
  stack?: string;
  /** The block scrolls when it grows taller than this. A number is in pixels. */
  maxHeight?: number | string;
  /** The accessible name of the block. */
  label?: string;
  sx?: StyleXStyles;
}

const statuses: Record<TestStatus, TraceStatus> = {
  passed: 'done',
  failed: 'error',
  skipped: 'skipped',
  running: 'running',
  pending: 'pending',
};

const defaultLabels: Record<TestStatus, string> = {
  passed: 'Passed',
  failed: 'Failed',
  skipped: 'Skipped',
  running: 'Running',
  pending: 'Pending',
};

const COUNTS: [Count, TraceStatus][] = [
  ['passed', 'done'],
  ['failed', 'error'],
  ['skipped', 'skipped'],
];

const MAX_HEIGHT = 240;

const bars = { passed: styles.passedBar, failed: styles.failedBar, skipped: styles.skippedBar };

/** Formats milliseconds as "850ms", "1.2s", or "2m 5s". */
export function formatDuration(ms: number): string {
  const value = Math.max(0, ms);
  if (value < 1000) return `${Math.round(value)}ms`;
  const seconds = Math.round(value / 100) / 10;
  if (seconds < 60) return `${seconds}s`;
  const total = Math.round(value / 1000);
  const rest = total % 60;
  return `${Math.floor(total / 60)}m${rest ? ` ${rest}s` : ''}`;
}

const SummaryContext = createContext<TestSummary | undefined>(undefined);
const SuiteContext = createContext<{ name: ReactNode; status: TestStatus }>({
  name: null,
  status: 'passed',
});

function TestResultsRoot({ summary, sx: overrideSx, ...props }: TestResultsRootProps) {
  return (
    <SummaryContext.Provider value={summary}>
      <div {...props} className={cx(props, styles.root, overrideSx)} />
    </SummaryContext.Provider>
  );
}

function TestResultsHeader({ sx: overrideSx, ...props }: TestResultsPartProps) {
  return <div {...props} className={cx(props, styles.header, overrideSx)} />;
}

// Each count has its own mark, so the kinds do not depend on color.
function TestResultsSummary({ labels, sx: overrideSx, ...props }: TestResultsSummaryProps) {
  const summary = useContext(SummaryContext);
  if (!summary) return null;
  const shown = COUNTS.filter(([kind]) => kind !== 'skipped' || (summary.skipped ?? 0) > 0);
  return (
    <div {...props} className={cx(props, styles.summary, overrideSx)}>
      {shown.map(([kind, status], i) => (
        <span
          key={kind}
          data-status={status}
          {...stylex.props(rowMarker, styles.count, !summary[kind] && styles.zero)}
        >
          <Trace.Icon sx={summary[kind] ? styles[kind] : styles.zero} />
          {summary[kind] ?? 0} {labels?.[kind] ?? kind}
          {i < shown.length - 1 && <span {...stylex.props(hidden.base)}>,</span>}
        </span>
      ))}
    </div>
  );
}

function TestResultsDuration({ ms, sx: overrideSx, ...props }: TestResultsDurationProps) {
  const summary = useContext(SummaryContext);
  const value = ms ?? summary?.duration;
  if (value == null) return null;
  return (
    <span {...props} className={cx(props, styles.duration, overrideSx)}>
      {formatDuration(value)}
    </span>
  );
}

function TestResultsProgress({
  label = 'Tests',
  sx: overrideSx,
  ...props
}: TestResultsProgressProps) {
  const summary = useContext(SummaryContext);
  if (!summary) return null;
  const { passed, failed, skipped = 0 } = summary;
  const done = passed + failed + skipped;
  const total = Math.max(summary.total ?? done, done);
  const parts: string[] = [`${passed} passed`, `${failed} failed`];
  if (skipped) parts.push(`${skipped} skipped`);
  if (total > done) parts.push(`${done} of ${total} run`);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-valuetext={parts.join(', ')}
      {...props}
      className={cx(props, styles.track, overrideSx)}
    >
      {COUNTS.map(([kind]) =>
        summary[kind] ? (
          <span key={kind} {...stylex.props(styles.segment(summary[kind]), bars[kind])} />
        ) : null,
      )}
      {total > done && <span {...stylex.props(styles.segment(total - done))} />}
    </div>
  );
}

function TestResultsContent({ sx: overrideSx, ...props }: TestResultsPartProps) {
  return <Trace.Root {...props} sx={[styles.content, overrideSx]} />;
}

// A suite with a failure opens at first, so the failure is in view.
function TestResultsSuite({ name, status, defaultOpen, ...props }: TestResultsSuiteProps) {
  return (
    <SuiteContext.Provider value={{ name, status }}>
      <Trace.Collapsible
        data-status={status}
        defaultOpen={defaultOpen ?? status === 'failed'}
        {...props}
      />
    </SuiteContext.Provider>
  );
}

function TestResultsSuiteName({ labels, icon, children, ...props }: TestResultsSuiteNameProps) {
  const { name, status } = useContext(SuiteContext);
  return (
    <Trace.Trigger
      status={statuses[status]}
      labels={{ [statuses[status]]: labels?.[status] ?? defaultLabels[status] }}
      {...props}
    >
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>{children ?? name}</Trace.Title>
    </Trace.Trigger>
  );
}

function TestResultsSuiteContent(props: TraceContentProps) {
  return <Trace.Content {...props} />;
}

function TestResultsTest({
  name,
  status,
  duration,
  labels,
  icon,
  children,
  ...props
}: TestResultsTestProps) {
  return (
    <Trace.Line
      status={statuses[status]}
      labels={{ [statuses[status]]: labels?.[status] ?? defaultLabels[status] }}
      {...props}
    >
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>
        {name}
        {duration != null && (
          <span {...stylex.props(styles.testDuration)}>{formatDuration(duration)}</span>
        )}
      </Trace.Title>
      {children != null && children !== false && <Trace.Body>{children}</Trace.Body>}
    </Trace.Line>
  );
}

function TestResultsError({
  message,
  stack,
  maxHeight = MAX_HEIGHT,
  label = 'Error',
  sx: overrideSx,
  ...props
}: TestResultsErrorProps) {
  const lines = [
    ...(message ? message.split('\n').map((text) => [text, styles.message] as const) : []),
    ...(stack ? stack.split('\n').map((text) => [text, styles.stack] as const) : []),
  ];
  if (lines.length === 0) return null;
  return (
    <CodeBlock.Root size="sm" {...props} sx={overrideSx}>
      <CodeBlock.Content wrap maxHeight={maxHeight} aria-label={label}>
        {lines.map(([text, style], i) => (
          <CodeBlock.Line key={i} sx={style}>
            {text}
          </CodeBlock.Line>
        ))}
      </CodeBlock.Content>
    </CodeBlock.Root>
  );
}

export const TestResults = {
  Root: TestResultsRoot,
  Header: TestResultsHeader,
  Summary: TestResultsSummary,
  Duration: TestResultsDuration,
  Progress: TestResultsProgress,
  Content: TestResultsContent,
  Suite: TestResultsSuite,
  SuiteName: TestResultsSuiteName,
  SuiteContent: TestResultsSuiteContent,
  Test: TestResultsTest,
  Error: TestResultsError,
};

export type {
  TestStatus,
  TestLabels,
  TestSummary,
  TestResultsRootProps,
  TestResultsSummaryProps,
  TestResultsDurationProps,
  TestResultsProgressProps,
  TestResultsSuiteProps,
  TestResultsSuiteNameProps,
  TestResultsTestProps,
  TestResultsErrorProps,
};
