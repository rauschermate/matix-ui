import { NavigationMenu } from './navigation-menu';

export { NavigationMenu };

// RSC cannot read `NavigationMenu.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const NavigationMenuRoot: typeof NavigationMenu.Root = NavigationMenu.Root;
export const NavigationMenuList: typeof NavigationMenu.List = NavigationMenu.List;
export const NavigationMenuItem: typeof NavigationMenu.Item = NavigationMenu.Item;
export const NavigationMenuTrigger: typeof NavigationMenu.Trigger = NavigationMenu.Trigger;
export const NavigationMenuContent: typeof NavigationMenu.Content = NavigationMenu.Content;
export const NavigationMenuLink: typeof NavigationMenu.Link = NavigationMenu.Link;
export const NavigationMenuPortal: typeof NavigationMenu.Portal = NavigationMenu.Portal;
export const NavigationMenuPositioner: typeof NavigationMenu.Positioner = NavigationMenu.Positioner;
export const NavigationMenuPopup: typeof NavigationMenu.Popup = NavigationMenu.Popup;
export const NavigationMenuViewport: typeof NavigationMenu.Viewport = NavigationMenu.Viewport;
