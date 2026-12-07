import { Queue } from './queue';

export { Queue };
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
} from './queue';

// RSC cannot read `Queue.Root` from a client reference, so each part needs a named export.
export const QueueRoot: typeof Queue.Root = Queue.Root;
export const QueueSection: typeof Queue.Section = Queue.Section;
export const QueueSectionTrigger: typeof Queue.SectionTrigger = Queue.SectionTrigger;
export const QueueSectionContent: typeof Queue.SectionContent = Queue.SectionContent;
export const QueueList: typeof Queue.List = Queue.List;
export const QueueItem: typeof Queue.Item = Queue.Item;
export const QueueItemIndicator: typeof Queue.ItemIndicator = Queue.ItemIndicator;
export const QueueItemContent: typeof Queue.ItemContent = Queue.ItemContent;
export const QueueItemDescription: typeof Queue.ItemDescription = Queue.ItemDescription;
export const QueueItemActions: typeof Queue.ItemActions = Queue.ItemActions;
export const QueueItemAction: typeof Queue.ItemAction = Queue.ItemAction;
