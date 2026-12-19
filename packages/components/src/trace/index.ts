import { Trace } from './trace';

export { Trace };
export type { TraceStatus, TraceLabels } from './trace';

// RSC cannot read `Trace.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const TraceRoot: typeof Trace.Root = Trace.Root;
export const TraceLine: typeof Trace.Line = Trace.Line;
export const TraceIcon: typeof Trace.Icon = Trace.Icon;
export const TraceTitle: typeof Trace.Title = Trace.Title;
export const TraceDescription: typeof Trace.Description = Trace.Description;
export const TraceBody: typeof Trace.Body = Trace.Body;
export const TraceCollapsible: typeof Trace.Collapsible = Trace.Collapsible;
export const TraceTrigger: typeof Trace.Trigger = Trace.Trigger;
export const TraceContent: typeof Trace.Content = Trace.Content;
