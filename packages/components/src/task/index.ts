import { Task } from './task';

export { Task };
export type {
  TaskStatus,
  TaskLabels,
  TaskRootProps,
  TaskTriggerProps,
  TaskContentProps,
  TaskItemProps,
  TaskItemFileProps,
} from './task';

// RSC cannot read `Task.Root` from a client reference, so each part needs a named export.
export const TaskRoot: typeof Task.Root = Task.Root;
export const TaskTrigger: typeof Task.Trigger = Task.Trigger;
export const TaskContent: typeof Task.Content = Task.Content;
export const TaskItem: typeof Task.Item = Task.Item;
export const TaskItemFile: typeof Task.ItemFile = Task.ItemFile;
