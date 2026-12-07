'use client';

import type { AnchorHTMLAttributes, ComponentProps, HTMLAttributes, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Trace, type TraceStatus } from '../trace/trace';
import { styles as traceStyles } from '../trace/trace.styles';
import { Badge } from '../badge/badge';
import { styles } from './chain-of-thought.styles';
import { hostName } from '../_utils/host-name';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type ChainOfThoughtStepStatus = 'pending' | 'active' | 'complete';

type ChainOfThoughtLabels = Partial<Record<ChainOfThoughtStepStatus, string>>;

type TraceCollapsibleProps = ComponentProps<typeof Trace.Collapsible>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;
type TraceLineProps = ComponentProps<typeof Trace.Line>;
type TraceContentProps = ComponentProps<typeof Trace.Content>;
type BadgeProps = ComponentProps<typeof Badge>;

interface StatusProps {
  /** The state of the work. Without a status, the line is neutral. */
  status?: ChainOfThoughtStepStatus;
  /** Replaces the status text that screen readers announce. */
  labels?: ChainOfThoughtLabels;
  /** A custom icon in place of the default icon for each status. Size it to `1em`. */
  icon?: ReactNode;
}

type ChainOfThoughtRootProps = TraceCollapsibleProps;

interface ChainOfThoughtHeaderProps
  extends Omit<TraceTriggerProps, 'status' | 'labels'>, StatusProps {
  /** The summary. Default: "Chain of thought". */
  children?: ReactNode;
}

type ChainOfThoughtContentProps = TraceContentProps;

interface ChainOfThoughtStepProps extends Omit<TraceLineProps, 'status' | 'labels'>, StatusProps {
  /** What the step does. */
  label: ReactNode;
  /** A line of detail under the label. */
  description?: ReactNode;
  /** Block content under the step, such as search results or an image. */
  children?: ReactNode;
}

interface ChainOfThoughtSearchResultsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'className' | 'style'
> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface ChainOfThoughtSearchResultProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'className' | 'style'
> {
  /** Makes the result a link that opens in a new tab. */
  href?: string;
  /** A favicon or an icon before the text. Size it to `1em`. */
  icon?: ReactNode;
  /** The text. Default: the host name of `href`. */
  children?: ReactNode;
  /** Replaces the hidden text that tells a screen reader the link opens in a new tab. */
  labels?: { newTab?: string };
  sx?: StyleXStyles;
}

// ── Status ─────────────────────────────────────────────────────────

const traceStatus: Record<ChainOfThoughtStepStatus, TraceStatus> = {
  pending: 'pending',
  active: 'running',
  complete: 'done',
};

function traceProps({ status, labels }: StatusProps) {
  return {
    status: status && traceStatus[status],
    labels: labels && { pending: labels.pending, running: labels.active, done: labels.complete },
  };
}

// ── Sub-components ──────────────────────────────────────────────────

function ChainOfThoughtRoot(props: ChainOfThoughtRootProps) {
  return <Trace.Collapsible role={undefined} {...props} />;
}

function ChainOfThoughtHeader({
  status,
  labels,
  icon,
  children,
  ...props
}: ChainOfThoughtHeaderProps) {
  return (
    <Trace.Trigger {...traceProps({ status, labels })} {...props}>
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>{children ?? 'Chain of thought'}</Trace.Title>
    </Trace.Trigger>
  );
}

function ChainOfThoughtContent(props: ChainOfThoughtContentProps) {
  return <Trace.Content {...props} />;
}

function ChainOfThoughtStep({
  status,
  labels,
  icon,
  label,
  description,
  children,
  ...props
}: ChainOfThoughtStepProps) {
  return (
    <Trace.Line {...traceProps({ status, labels })} {...props}>
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>{label}</Trace.Title>
      {description != null && <Trace.Description>{description}</Trace.Description>}
      {children != null && <Trace.Body>{children}</Trace.Body>}
    </Trace.Line>
  );
}

function ChainOfThoughtSearchResults({
  sx: overrideSx,
  ...props
}: ChainOfThoughtSearchResultsProps) {
  return <div {...props} className={cx(props, styles.results, overrideSx)} />;
}

function ChainOfThoughtSearchResult({
  href,
  icon,
  children,
  labels,
  sx: overrideSx,
  ...props
}: ChainOfThoughtSearchResultProps) {
  const text = children ?? (href == null ? null : hostName(href));

  if (href == null) {
    return (
      <Badge
        variant="outline"
        size="sm"
        icon={icon}
        {...(props as BadgeProps)}
        sx={[styles.badge, overrideSx]}
      >
        <span {...stylex.props(styles.text)}>{text}</span>
      </Badge>
    );
  }

  return (
    <a
      href={href}
      rel="noreferrer"
      {...props}
      target="_blank"
      className={cx(props, styles.link, overrideSx)}
    >
      <Badge variant="outline" size="sm" icon={icon} sx={[styles.badge, styles.linkBadge]}>
        <span {...stylex.props(styles.text)}>{text}</span>
      </Badge>
      <span {...stylex.props(traceStyles.statusLabel)}>
        {` ${labels?.newTab ?? '(opens in a new tab)'}`}
      </span>
    </a>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const ChainOfThought = {
  Root: ChainOfThoughtRoot,
  Header: ChainOfThoughtHeader,
  Content: ChainOfThoughtContent,
  Step: ChainOfThoughtStep,
  SearchResults: ChainOfThoughtSearchResults,
  SearchResult: ChainOfThoughtSearchResult,
};

export type {
  ChainOfThoughtStepStatus,
  ChainOfThoughtLabels,
  ChainOfThoughtRootProps,
  ChainOfThoughtHeaderProps,
  ChainOfThoughtContentProps,
  ChainOfThoughtStepProps,
  ChainOfThoughtSearchResultsProps,
  ChainOfThoughtSearchResultProps,
};
