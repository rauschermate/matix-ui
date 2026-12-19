import { Tool } from './tool';

export { Tool };
export type { ToolState, ToolLabels } from './tool';

// RSC cannot read `Tool.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const ToolRoot: typeof Tool.Root = Tool.Root;
export const ToolTrigger: typeof Tool.Trigger = Tool.Trigger;
export const ToolContent: typeof Tool.Content = Tool.Content;
export const ToolInput: typeof Tool.Input = Tool.Input;
export const ToolOutput: typeof Tool.Output = Tool.Output;
