import { Dialog } from './dialog';

export { Dialog };

// RSC cannot read `Dialog.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const DialogRoot: typeof Dialog.Root = Dialog.Root;
export const DialogTrigger: typeof Dialog.Trigger = Dialog.Trigger;
export const DialogPortal: typeof Dialog.Portal = Dialog.Portal;
export const DialogBackdrop: typeof Dialog.Backdrop = Dialog.Backdrop;
export const DialogPopup: typeof Dialog.Popup = Dialog.Popup;
export const DialogTitle: typeof Dialog.Title = Dialog.Title;
export const DialogDescription: typeof Dialog.Description = Dialog.Description;
export const DialogClose: typeof Dialog.Close = Dialog.Close;
