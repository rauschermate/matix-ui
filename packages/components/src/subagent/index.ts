import { Subagent } from './subagent';

export { Subagent };
export type { SubagentStatus, SubagentLabels } from './subagent';

// RSC cannot read `Subagent.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const SubagentRoot: typeof Subagent.Root = Subagent.Root;
export const SubagentTrigger: typeof Subagent.Trigger = Subagent.Trigger;
export const SubagentContent: typeof Subagent.Content = Subagent.Content;
export const SubagentInstructions: typeof Subagent.Instructions = Subagent.Instructions;
export const SubagentTools: typeof Subagent.Tools = Subagent.Tools;
export const SubagentTool: typeof Subagent.Tool = Subagent.Tool;
export const SubagentOutput: typeof Subagent.Output = Subagent.Output;
