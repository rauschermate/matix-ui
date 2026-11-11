import { Collapsible } from './collapsible';

export { Collapsible };

// RSC cannot read `Collapsible.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const CollapsibleRoot: typeof Collapsible.Root = Collapsible.Root;
export const CollapsibleTrigger: typeof Collapsible.Trigger = Collapsible.Trigger;
export const CollapsiblePanel: typeof Collapsible.Panel = Collapsible.Panel;
