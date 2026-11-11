import { Drawer } from './drawer';

export { Drawer };

// RSC cannot read `Drawer.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const DrawerRoot: typeof Drawer.Root = Drawer.Root;
export const DrawerTrigger: typeof Drawer.Trigger = Drawer.Trigger;
export const DrawerPortal: typeof Drawer.Portal = Drawer.Portal;
export const DrawerBackdrop: typeof Drawer.Backdrop = Drawer.Backdrop;
export const DrawerPopup: typeof Drawer.Popup = Drawer.Popup;
export const DrawerTitle: typeof Drawer.Title = Drawer.Title;
export const DrawerDescription: typeof Drawer.Description = Drawer.Description;
export const DrawerClose: typeof Drawer.Close = Drawer.Close;
