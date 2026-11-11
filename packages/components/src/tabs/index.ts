import { Tabs } from './tabs';

export { Tabs };

// RSC cannot read `Tabs.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const TabsRoot: typeof Tabs.Root = Tabs.Root;
export const TabsList: typeof Tabs.List = Tabs.List;
export const TabsTab: typeof Tabs.Tab = Tabs.Tab;
export const TabsPanel: typeof Tabs.Panel = Tabs.Panel;
