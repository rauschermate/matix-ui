'use client';

import type {
  ComponentProps,
  CSSProperties,
  HTMLAttributes,
  LiHTMLAttributes,
  ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Collapsible } from '../collapsible/collapsible';
import { Trace, type TraceStatus } from '../trace/trace';
import { rowMarker, styles as traceStyles } from '../trace/trace.styles';
import { ScrollArea } from '../scroll-area/scroll-area';
import { Badge } from '../badge/badge';
import { IconButton } from '../icon-button/icon-button';
import { ChevronDownIcon } from '../_icons/icons';
import { MAX_HEIGHT, styles } from './queue.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type QueueItemStatus = 'pending' | 'in-progress' | 'completed';

type QueueItemLabels = Partial<Record<QueueItemStatus, string>>;

type CollapsibleRootProps = ComponentProps<typeof Collapsible.Root>;
type CollapsibleTriggerProps = ComponentProps<typeof Collapsible.Trigger>;
type CollapsiblePanelProps = ComponentProps<typeof Collapsible.Panel>;
type TraceIconProps = ComponentProps<typeof Trace.Icon>;
type IconButtonProps = ComponentProps<typeof IconButton>;

interface QueuePartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

type QueueSectionProps = CollapsibleRootProps;

interface QueueSectionTriggerProps extends Omit<CollapsibleTriggerProps, 'render'> {
  /** The number of items in the section. It shows next to the title. */
  count?: number;
  /** Replaces the count text that screen readers announce. Default: "3 items". */
  labels?: { count?: (count: number) => string };
  /** Replaces the chevron. Size it to `1em`. */
  icon?: ReactNode;
  /** The title of the section. */
  children?: ReactNode;
}

type QueueSectionContentProps = CollapsiblePanelProps;

interface QueueListProps extends Omit<HTMLAttributes<HTMLUListElement>, 'className' | 'style'> {
  /** The list scrolls when it grows taller than this. A number is in pixels. Default: 320. */
  maxHeight?: number | string;
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface QueueItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'className' | 'style'> {
  /** The state of the item. The indicator, the hidden status text, and the text style show it. */
  status?: QueueItemStatus;
  /** Replaces the status text that screen readers announce. */
  labels?: QueueItemLabels;
  sx?: StyleXStyles;
  children?: ReactNode;
}

type QueueItemIndicatorProps = TraceIconProps;

type QueueItemActionProps = Omit<IconButtonProps, 'variant'>;

// ── Status ─────────────────────────────────────────────────────────

const traceStatus: Record<QueueItemStatus, TraceStatus> = {
  pending: 'pending',
  'in-progress': 'running',
  completed: 'done',
};

const defaultLabels: Record<QueueItemStatus, string> = {
  pending: 'Pending',
  'in-progress': 'In progress',
  completed: 'Completed',
};

const itemCount = (count: number) => `${count} ${count === 1 ? 'item' : 'items'}`;

// ── Sub-components ──────────────────────────────────────────────────

function QueueRoot({ sx: overrideSx, ...props }: QueuePartProps) {
  return <div {...props} className={cx(props, traceStyles.text, styles.root, overrideSx)} />;
}

function QueueSection({ defaultOpen = true, ...props }: QueueSectionProps) {
  return <Collapsible.Root defaultOpen={defaultOpen} {...props} />;
}

// The count is hidden from assistive technology, and a hidden text names it,
// for example "To do, 3 items".
function QueueSectionTrigger({
  count,
  labels,
  icon,
  sx: overrideSx,
  children,
  ...props
}: QueueSectionTriggerProps) {
  return (
    <Collapsible.Trigger
      {...props}
      render={<button type="button" />}
      sx={[rowMarker, traceStyles.trigger, styles.sectionTrigger, overrideSx]}
    >
      <span {...stylex.props(styles.sectionTitle)}>{children}</span>
      {count != null && (
        <>
          <Badge size="sm" variant="soft" aria-hidden="true" sx={styles.count}>
            {count}
          </Badge>
          <span {...stylex.props(traceStyles.statusLabel)}>
            {`, ${(labels?.count ?? itemCount)(count)}`}
          </span>
        </>
      )}
      <span aria-hidden="true" {...stylex.props(traceStyles.chevron, styles.chevron)}>
        {icon ?? <ChevronDownIcon size="1em" />}
      </span>
    </Collapsible.Trigger>
  );
}

function QueueSectionContent(props: QueueSectionContentProps) {
  return <Collapsible.Panel {...props} />;
}

// `role="list"` keeps the list semantics that Safari drops with `list-style: none`.
function QueueList({ maxHeight, sx: overrideSx, ...props }: QueueListProps) {
  const value = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;
  return (
    <ScrollArea.Root
      style={value == null ? undefined : ({ [MAX_HEIGHT]: value } as CSSProperties)}
      sx={styles.scroll}
    >
      <ScrollArea.Viewport sx={styles.viewport}>
        <ul role="list" {...props} className={cx(props, styles.list, overrideSx)} />
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar>
        <ScrollArea.Thumb />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}

function QueueItem({
  status = 'pending',
  labels,
  sx: overrideSx,
  children,
  ...props
}: QueueItemProps) {
  return (
    <li
      data-status={traceStatus[status]}
      {...props}
      className={cx(props, rowMarker, styles.item, overrideSx)}
    >
      <span {...stylex.props(traceStyles.statusLabel)}>
        {`${labels?.[status] ?? defaultLabels[status]},`}
      </span>
      {children}
    </li>
  );
}

function QueueItemIndicator(props: QueueItemIndicatorProps) {
  return <Trace.Icon {...props} />;
}

function QueueItemContent({ sx: overrideSx, ...props }: QueuePartProps) {
  return <div {...props} className={cx(props, styles.content, overrideSx)} />;
}

function QueueItemDescription({ sx: overrideSx, ...props }: QueuePartProps) {
  return <div {...props} className={cx(props, styles.description, overrideSx)} />;
}

function QueueItemActions({ sx: overrideSx, ...props }: QueuePartProps) {
  return <div {...props} className={cx(props, styles.actions, overrideSx)} />;
}

function QueueItemAction(props: QueueItemActionProps) {
  return <IconButton size="sm" {...props} variant="ghost" />;
}

// ── Compound export ─────────────────────────────────────────────────

export const Queue = {
  Root: QueueRoot,
  Section: QueueSection,
  SectionTrigger: QueueSectionTrigger,
  SectionContent: QueueSectionContent,
  List: QueueList,
  Item: QueueItem,
  ItemIndicator: QueueItemIndicator,
  ItemContent: QueueItemContent,
  ItemDescription: QueueItemDescription,
  ItemActions: QueueItemActions,
  ItemAction: QueueItemAction,
};

export type {
  QueueItemStatus,
  QueueItemLabels,
  QueuePartProps,
  QueueSectionProps,
  QueueSectionTriggerProps,
  QueueSectionContentProps,
  QueueListProps,
  QueueItemProps,
  QueueItemIndicatorProps,
  QueueItemActionProps,
};
