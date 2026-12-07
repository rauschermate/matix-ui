import { Checkpoint } from './checkpoint';

export { Checkpoint };
export type { CheckpointRootProps, CheckpointTriggerProps } from './checkpoint';

// The entry ships as a client module, because the folder holds a client part.
// RSC cannot read `Checkpoint.Root` from a client reference, so each part needs a named export.
export const CheckpointRoot: typeof Checkpoint.Root = Checkpoint.Root;
export const CheckpointIcon: typeof Checkpoint.Icon = Checkpoint.Icon;
export const CheckpointTrigger: typeof Checkpoint.Trigger = Checkpoint.Trigger;
export const CheckpointLabel: typeof Checkpoint.Label = Checkpoint.Label;
