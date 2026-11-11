import { Popover } from './popover';

export { Popover };

// RSC cannot read `Popover.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const PopoverRoot: typeof Popover.Root = Popover.Root;
export const PopoverTrigger: typeof Popover.Trigger = Popover.Trigger;
export const PopoverPortal: typeof Popover.Portal = Popover.Portal;
export const PopoverPositioner: typeof Popover.Positioner = Popover.Positioner;
export const PopoverPopup: typeof Popover.Popup = Popover.Popup;
export const PopoverTitle: typeof Popover.Title = Popover.Title;
export const PopoverDescription: typeof Popover.Description = Popover.Description;
export const PopoverClose: typeof Popover.Close = Popover.Close;
