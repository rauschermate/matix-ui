import { Reasoning } from './reasoning';

export { Reasoning };
export type {
  ReasoningLabels,
  ReasoningRootProps,
  ReasoningTriggerProps,
  ReasoningContentProps,
} from './reasoning';

// RSC cannot read `Reasoning.Root` from a client reference, so each part needs a named export.
export const ReasoningRoot: typeof Reasoning.Root = Reasoning.Root;
export const ReasoningTrigger: typeof Reasoning.Trigger = Reasoning.Trigger;
export const ReasoningContent: typeof Reasoning.Content = Reasoning.Content;
