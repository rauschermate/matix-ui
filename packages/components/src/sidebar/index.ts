import { Sidebar } from './sidebar';

export { Sidebar };
export type {
  SidebarWidth,
  SidebarLabels,
  SidebarRootProps,
  SidebarPartProps,
  SidebarContentProps,
  SidebarItemProps,
  SidebarSectionProps,
} from './sidebar';

// RSC cannot read `Sidebar.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const SidebarRoot: typeof Sidebar.Root = Sidebar.Root;
export const SidebarHeader: typeof Sidebar.Header = Sidebar.Header;
export const SidebarContent: typeof Sidebar.Content = Sidebar.Content;
export const SidebarFooter: typeof Sidebar.Footer = Sidebar.Footer;
export const SidebarSection: typeof Sidebar.Section = Sidebar.Section;
export const SidebarItem: typeof Sidebar.Item = Sidebar.Item;
export const SidebarGroup: typeof Sidebar.Group = Sidebar.Group;
