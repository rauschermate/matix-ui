'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import { Collapsible } from '../collapsible/collapsible';
import { Trace } from '../trace/trace';
import { styles as traceStyles } from '../trace/trace.styles';
import { MAX_HEIGHT, styles } from './reasoning.styles';
import { useAutoOpen } from './auto-open';

// ── Types ──────────────────────────────────────────────────────────

type TraceCollapsibleProps = ComponentProps<typeof Trace.Collapsible>;
type TraceTriggerProps = ComponentProps<typeof Trace.Trigger>;
type CollapsiblePanelProps = ComponentProps<typeof Collapsible.Panel>;

interface ReasoningRootProps extends TraceCollapsibleProps {
  /** The model is thinking. The panel opens, and the title shimmers. */
  streaming?: boolean;
  /**
   * How long the model thought, in seconds. The title shows it after the stream.
   * Without it, the root times each stream that it sees start.
   */
  duration?: number;
}

interface ReasoningLabels {
  /** The title while `streaming`. Default: "Thinking". */
  thinking?: string;
  /** The title after the stream, without a `duration`. Default: "Thought". */
  thought?: string;
  /** The title after the stream, with a `duration`. Default: "Thought for 5 seconds". */
  thoughtFor?: (seconds: number) => string;
}

interface ReasoningTriggerProps extends Omit<TraceTriggerProps, 'status' | 'labels'> {
  /** Replaces the default titles, for example to translate them. */
  labels?: ReasoningLabels;
  /** A custom icon in place of the default icon. Size it to `1em`. */
  icon?: ReactNode;
  /** A title in place of the default title. */
  children?: ReactNode;
}

interface ReasoningContentProps extends CollapsiblePanelProps {
  /** A maximum height. Past it, the text scrolls, and it follows the stream. */
  maxHeight?: number | string;
  children?: ReactNode;
}

// ── Helpers ────────────────────────────────────────────────────────

const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`;

export function formatDuration(seconds: number): string {
  const total = Math.max(1, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  if (minutes === 0) return plural(rest, 'second');
  return rest === 0
    ? plural(minutes, 'minute')
    : `${plural(minutes, 'minute')} ${plural(rest, 'second')}`;
}

const thoughtFor = (seconds: number) => `Thought for ${formatDuration(seconds)}`;

interface ReasoningState {
  streaming: boolean;
  duration?: number;
}

const ReasoningContext = createContext<ReasoningState>({ streaming: false });

// A stream that was already over at mount has no start time, so it gets no measure.
function useMeasuredSeconds(streaming: boolean) {
  const [seconds, setSeconds] = useState<number>();
  const startedAt = useRef<number>(null);

  useEffect(() => {
    if (streaming) {
      startedAt.current = Date.now();
      setSeconds(undefined);
    } else if (startedAt.current != null) {
      setSeconds((Date.now() - startedAt.current) / 1000);
      startedAt.current = null;
    }
  }, [streaming]);

  return seconds;
}

// ── Sub-components ──────────────────────────────────────────────────

function ReasoningRoot({
  streaming = false,
  duration,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: ReasoningRootProps) {
  const [autoOpen, setOpen] = useAutoOpen(streaming, defaultOpen);
  const measured = useMeasuredSeconds(streaming);
  const shown = duration ?? measured;
  const state = useMemo(() => ({ streaming, duration: shown }), [streaming, shown]);

  return (
    <ReasoningContext.Provider value={state}>
      <Trace.Collapsible
        role={undefined}
        data-streaming={streaming ? '' : undefined}
        {...props}
        open={open ?? autoOpen}
        onOpenChange={(next, details) => {
          setOpen(next);
          onOpenChange?.(next, details);
        }}
      />
    </ReasoningContext.Provider>
  );
}

// The title names the state, so the row sets `data-status` for the icon and
// the shimmer, and skips the hidden status text that `status` adds.
function ReasoningTrigger({ labels, icon, children, ...props }: ReasoningTriggerProps) {
  const { streaming, duration } = useContext(ReasoningContext);
  let title = children;
  if (title == null) {
    if (streaming) title = labels?.thinking ?? 'Thinking';
    else if (duration != null) title = (labels?.thoughtFor ?? thoughtFor)(duration);
    else title = labels?.thought ?? 'Thought';
  }

  return (
    <Trace.Trigger data-status={streaming ? 'running' : 'done'} {...props}>
      <Trace.Icon>{icon}</Trace.Icon>
      <Trace.Title>{title}</Trace.Title>
    </Trace.Trigger>
  );
}

function ReasoningContent({ maxHeight, children, ...props }: ReasoningContentProps) {
  const { streaming } = useContext(ReasoningContext);
  const scrolls = maxHeight != null;
  const value = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;

  return (
    <Collapsible.Panel {...props}>
      <div
        // A region that scrolls must take focus, so keyboard users can scroll it.
        {...(scrolls ? { tabIndex: 0, role: 'region', 'aria-label': 'Reasoning' } : null)}
        style={scrolls ? ({ [MAX_HEIGHT]: value } as CSSProperties) : undefined}
        {...stylex.props(
          traceStyles.list,
          styles.content,
          scrolls && styles.scroll,
          scrolls && streaming && styles.follow,
        )}
      >
        <div {...stylex.props(styles.text)}>{children}</div>
      </div>
    </Collapsible.Panel>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Reasoning = {
  Root: ReasoningRoot,
  Trigger: ReasoningTrigger,
  Content: ReasoningContent,
};

export type { ReasoningLabels, ReasoningRootProps, ReasoningTriggerProps, ReasoningContentProps };
