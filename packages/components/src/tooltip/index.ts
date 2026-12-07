import { Tooltip } from './tooltip';

export { Tooltip };

// RSC cannot read `Tooltip.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const TooltipProvider: typeof Tooltip.Provider = Tooltip.Provider;
export const TooltipRoot: typeof Tooltip.Root = Tooltip.Root;
export const TooltipTrigger: typeof Tooltip.Trigger = Tooltip.Trigger;
export const TooltipPortal: typeof Tooltip.Portal = Tooltip.Portal;
export const TooltipPositioner: typeof Tooltip.Positioner = Tooltip.Positioner;
export const TooltipPopup: typeof Tooltip.Popup = Tooltip.Popup;
