'use client';

import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Collapsible } from '../collapsible/collapsible';
import { ChevronDownIcon } from '../_icons/icons';
import { strokeClass } from '../_icons/icons.styles';
import { runningStyles } from '../shimmer/shimmer.styles';
import { rowMarker, styles } from './trace.styles';
import { useLiveList } from './live';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type TraceStatus = 'pending' | 'running' | 'done' | 'error' | 'skipped';

type TraceLabels = Partial<Record<TraceStatus, string>>;

interface TraceStatusProps {
  /** The state of the step. Without a status, the line is neutral. */
  status?: TraceStatus;
  /** Replaces the status text that screen readers announce before the line. */
  labels?: TraceLabels;
}

interface TraceRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface TraceLineProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'>, TraceStatusProps {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface TraceIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> {
  /** A custom icon. Replaces the default icon for each status. Size it to `1em`. */
  children?: ReactNode;
  sx?: StyleXStyles;
}

interface TraceTextProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface TraceBodyProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

type CollapsibleRootProps = ComponentProps<typeof Collapsible.Root>;
type CollapsibleTriggerProps = ComponentProps<typeof Collapsible.Trigger>;
type CollapsiblePanelProps = ComponentProps<typeof Collapsible.Panel>;

interface TraceCollapsibleProps extends CollapsibleRootProps {
  sx?: StyleXStyles;
}

interface TraceTriggerProps extends Omit<CollapsibleTriggerProps, 'render'>, TraceStatusProps {
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { indicator?: ReactNode };
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface TraceContentProps extends CollapsiblePanelProps {
  sx?: StyleXStyles;
  children?: ReactNode;
}

// ── Status ─────────────────────────────────────────────────────────

const defaultLabels: Record<TraceStatus, string> = {
  pending: 'Pending',
  running: 'Running',
  done: 'Done',
  error: 'Error',
  skipped: 'Skipped',
};

function StatusLabel({ status, labels }: TraceStatusProps) {
  if (status === undefined) return null;
  const text = labels?.[status] ?? defaultLabels[status];
  // The comma makes a screen reader pause between the status and the title.
  return <span {...stylex.props(styles.statusLabel)}>{text},</span>;
}

// ── Sub-components ──────────────────────────────────────────────────

function TraceRoot({ sx: overrideSx, ...props }: TraceRootProps) {
  return <div role="list" {...props} className={cx(props, styles.text, styles.root, overrideSx)} />;
}

function TraceLine({ status, labels, sx: overrideSx, children, ...props }: TraceLineProps) {
  return (
    <div
      role="listitem"
      data-status={status}
      {...props}
      className={cx(props, rowMarker, styles.row, styles.enter, overrideSx)}
    >
      <StatusLabel status={status} labels={labels} />
      {children}
    </div>
  );
}

const glyph = (...style: StyleXStyles[]) =>
  `${strokeClass} ${stylex.props(styles.glyph, ...style).className}`;

const CIRCLE = 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0z';

// Every glyph is in the DOM, and the row status picks one through CSS. So the
// icon needs no status prop, and a status change cross-fades.
function TraceIcon({ children, sx: overrideSx, ...props }: TraceIconProps) {
  return (
    <span aria-hidden="true" {...props} className={cx(props, styles.icon, overrideSx)}>
      {children != null ? (
        <span {...stylex.props(styles.custom)}>{children}</span>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...stylex.props(styles.glyphs)}
        >
          <path d="M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0z" className={glyph(styles.glyphNeutral)} />
          <path
            d={CIRCLE}
            pathLength={16}
            strokeDasharray="1 1"
            className={glyph(styles.glyphPending)}
          />
          <path d="M21 12a9 9 0 1 1-6.219-8.56" className={glyph(styles.glyphRunning)} />
          <path d={`${CIRCLE}m5.5 0 2.5 2.5 5-5`} className={glyph(styles.glyphDone)} />
          <path d={`${CIRCLE}M12 8v4.5M12 16h.01`} className={glyph(styles.glyphError)} />
          <path d={`${CIRCLE}M5.64 5.64l12.72 12.72`} className={glyph(styles.glyphSkipped)} />
        </svg>
      )}
    </span>
  );
}

function TraceTitle({ sx: overrideSx, ...props }: TraceTextProps) {
  return <span {...props} className={cx(props, styles.title, runningStyles.text, overrideSx)} />;
}

function TraceDescription({ sx: overrideSx, ...props }: TraceTextProps) {
  return <span {...props} className={cx(props, styles.description, overrideSx)} />;
}

function TraceBody({ sx: overrideSx, ...props }: TraceBodyProps) {
  return <div {...props} className={cx(props, styles.body, overrideSx)} />;
}

function TraceCollapsible({ sx: overrideSx, ...props }: TraceCollapsibleProps) {
  return (
    <Collapsible.Root role="listitem" {...props} sx={[styles.text, styles.item, overrideSx]} />
  );
}

// `render` opts out of the Collapsible trigger look, so the row styles apply alone.
function TraceTrigger({
  status,
  labels,
  icons,
  sx: overrideSx,
  children,
  ...props
}: TraceTriggerProps) {
  return (
    <Collapsible.Trigger
      data-status={status}
      {...props}
      render={<button type="button" />}
      sx={[rowMarker, styles.row, styles.trigger, overrideSx]}
    >
      <StatusLabel status={status} labels={labels} />
      {children}
      <span aria-hidden="true" {...stylex.props(styles.chevron)}>
        {icons?.indicator ?? <ChevronDownIcon size="1em" />}
      </span>
    </Collapsible.Trigger>
  );
}

function TraceContent({ sx: overrideSx, children, ...props }: TraceContentProps) {
  return (
    <Collapsible.Panel {...props} sx={overrideSx}>
      <LiveList>{children}</LiveList>
    </Collapsible.Panel>
  );
}

// Its own component, so the list is new each time the panel opens.
function LiveList({ children }: { children?: ReactNode }) {
  const ref = useLiveList<HTMLDivElement>();
  return (
    <div ref={ref} role="list" {...stylex.props(styles.list, styles.live)}>
      {children}
    </div>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Trace = {
  Root: TraceRoot,
  Line: TraceLine,
  Icon: TraceIcon,
  Title: TraceTitle,
  Description: TraceDescription,
  Body: TraceBody,
  Collapsible: TraceCollapsible,
  Trigger: TraceTrigger,
  Content: TraceContent,
};

export type { TraceStatus };
