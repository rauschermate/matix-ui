'use client';

import { createContext, useContext, useMemo } from 'react';
import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Collapsible } from '../collapsible/collapsible';
import { Trace, type TraceStatus } from '../trace/trace';
import { styles as traceStyles, rowMarker } from '../trace/trace.styles';
import { useLiveList } from '../trace/live';
import { styles as shimmerStyles } from '../shimmer/shimmer.styles';
import { styles as cardStyles } from '../card/card.styles';
import { Button } from '../button/button';
import { IconButton } from '../icon-button/icon-button';
import { Progress } from '../progress/progress';
import { ChevronDownIcon } from '../_icons/icons';
import { styles } from './plan.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type PlanStepStatus = TraceStatus;

interface PlanLabels {
  /** The progress text. Default: "2 of 5 done". */
  progress?: (completed: number, total: number) => string;
}

type CollapsibleRootProps = ComponentProps<typeof Collapsible.Root>;
type CollapsibleTriggerProps = ComponentProps<typeof Collapsible.Trigger>;
type CollapsiblePanelProps = ComponentProps<typeof Collapsible.Panel>;
type TraceLineProps = ComponentProps<typeof Trace.Line>;
type ButtonProps = ComponentProps<typeof Button>;

interface PlanRootProps extends CollapsibleRootProps {
  /** The plan streams in. The title and the description shimmer. */
  streaming?: boolean;
  /** The number of steps that are done. The header shows the progress with `total`. */
  completed?: number;
  /** The number of steps. */
  total?: number;
  /** Replaces the progress text, for example to translate it. */
  labels?: PlanLabels;
}

interface PlanSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

type PlanTitleElement = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div';

interface PlanTitleProps extends Omit<HTMLAttributes<HTMLHeadingElement>, 'className' | 'style'> {
  /** The element to render. Pick the level that fits the page outline. */
  as?: PlanTitleElement;
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface PlanDescriptionProps extends Omit<
  HTMLAttributes<HTMLParagraphElement>,
  'className' | 'style'
> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface PlanTriggerProps extends Omit<CollapsibleTriggerProps, 'render' | 'children'> {
  /** The name of the button. Default: "Steps". */
  'aria-label'?: string;
  /** Replaces the chevron. Size it to `1em`. */
  icon?: ReactNode;
}

interface PlanContentProps extends CollapsiblePanelProps {
  children?: ReactNode;
}

interface PlanStepProps extends Omit<TraceLineProps, 'status' | 'labels'> {
  /** The state of the step. Without a status, the step is neutral. */
  status?: PlanStepStatus;
  /** Replaces the status text that screen readers announce. */
  labels?: Partial<Record<PlanStepStatus, string>>;
  /** A custom icon in place of the default icon for each status. Size it to `1em`. */
  icon?: ReactNode;
  /** What the step does. */
  label: ReactNode;
  /** A line of detail under the label. */
  description?: ReactNode;
  /** Block content under the step. */
  children?: ReactNode;
}

type PlanActionProps = ButtonProps;

// ── Helpers ────────────────────────────────────────────────────────

const progressText = (completed: number, total: number) => `${completed} of ${total} done`;

interface PlanState {
  streaming: boolean;
  completed?: number;
  total?: number;
  labels?: PlanLabels;
}

const PlanContext = createContext<PlanState>({ streaming: false });

// ── Sub-components ──────────────────────────────────────────────────

function PlanRoot({
  streaming = false,
  completed,
  total,
  labels,
  defaultOpen = true,
  sx: overrideSx,
  ...props
}: PlanRootProps) {
  const state = useMemo(
    () => ({ streaming, completed, total, labels }),
    [streaming, completed, total, labels],
  );
  return (
    <PlanContext.Provider value={state}>
      <Collapsible.Root
        aria-busy={streaming || undefined}
        data-streaming={streaming ? '' : undefined}
        defaultOpen={defaultOpen}
        {...props}
        sx={[cardStyles.root, styles.root, overrideSx]}
      />
    </PlanContext.Provider>
  );
}

function PlanHeader({ sx: overrideSx, children, ...props }: PlanSectionProps) {
  const { completed = 0, total, labels } = useContext(PlanContext);
  return (
    <div {...props} className={cx(props, cardStyles.header, styles.header, overrideSx)}>
      {children}
      {total != null && total > 0 && (
        <Progress
          value={Math.min(completed, total)}
          max={total}
          size="sm"
          label={
            <span {...stylex.props(styles.progressText)}>
              {(labels?.progress ?? progressText)(completed, total)}
            </span>
          }
          sx={styles.progress}
        />
      )}
    </div>
  );
}

function PlanTitle({ as: Element = 'h3', sx: overrideSx, ...props }: PlanTitleProps) {
  const { streaming } = useContext(PlanContext);
  return (
    <Element
      {...props}
      className={cx(
        props,
        cardStyles.title,
        styles.title,
        streaming && shimmerStyles.root,
        overrideSx,
      )}
    />
  );
}

function PlanDescription({ sx: overrideSx, ...props }: PlanDescriptionProps) {
  const { streaming } = useContext(PlanContext);
  return (
    <p
      {...props}
      className={cx(props, cardStyles.description, streaming && shimmerStyles.root, overrideSx)}
    />
  );
}

// The marker lets the chevron read `data-panel-open` from the button.
function PlanTrigger({
  'aria-label': label = 'Steps',
  icon,
  sx: overrideSx,
  ...props
}: PlanTriggerProps) {
  return (
    <Collapsible.Trigger
      {...props}
      render={
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={label}
          sx={[rowMarker, styles.trigger, overrideSx]}
        />
      }
    >
      <span aria-hidden="true" {...stylex.props(traceStyles.chevron, styles.chevron)}>
        {icon ?? <ChevronDownIcon size="1em" />}
      </span>
    </Collapsible.Trigger>
  );
}

function PlanContent({ children, ...props }: PlanContentProps) {
  return (
    <Collapsible.Panel {...props}>
      <StepList>{children}</StepList>
    </Collapsible.Panel>
  );
}

function StepList({ children }: { children?: ReactNode }) {
  const ref = useLiveList<HTMLDivElement>();
  return (
    <div ref={ref} role="list" {...stylex.props(traceStyles.text, styles.list, traceStyles.live)}>
      {children}
    </div>
  );
}

function PlanStep({ icon, label, description, children, ...props }: PlanStepProps) {
  return (
    <Trace.Line {...props}>
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>{label}</Trace.Title>
      {description != null && <Trace.Description>{description}</Trace.Description>}
      {children != null && <Trace.Body>{children}</Trace.Body>}
    </Trace.Line>
  );
}

function PlanFooter({ sx: overrideSx, ...props }: PlanSectionProps) {
  return (
    <div
      {...props}
      className={cx(props, cardStyles.footer, cardStyles.footerDivider, styles.footer, overrideSx)}
    />
  );
}

function PlanAction(props: PlanActionProps) {
  return <Button size="sm" {...props} />;
}

// ── Compound export ─────────────────────────────────────────────────

export const Plan = {
  Root: PlanRoot,
  Header: PlanHeader,
  Title: PlanTitle,
  Description: PlanDescription,
  Trigger: PlanTrigger,
  Content: PlanContent,
  Step: PlanStep,
  Footer: PlanFooter,
  Action: PlanAction,
};

export type {
  PlanStepStatus,
  PlanLabels,
  PlanRootProps,
  PlanSectionProps,
  PlanTitleProps,
  PlanDescriptionProps,
  PlanTriggerProps,
  PlanContentProps,
  PlanStepProps,
  PlanActionProps,
};
