import { AlertDialog } from './alert-dialog';

export { AlertDialog };

// RSC cannot read `AlertDialog.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const AlertDialogRoot: typeof AlertDialog.Root = AlertDialog.Root;
export const AlertDialogTrigger: typeof AlertDialog.Trigger = AlertDialog.Trigger;
export const AlertDialogPortal: typeof AlertDialog.Portal = AlertDialog.Portal;
export const AlertDialogBackdrop: typeof AlertDialog.Backdrop = AlertDialog.Backdrop;
export const AlertDialogPopup: typeof AlertDialog.Popup = AlertDialog.Popup;
export const AlertDialogTitle: typeof AlertDialog.Title = AlertDialog.Title;
export const AlertDialogDescription: typeof AlertDialog.Description = AlertDialog.Description;
export const AlertDialogClose: typeof AlertDialog.Close = AlertDialog.Close;
export const AlertDialogActions: typeof AlertDialog.Actions = AlertDialog.Actions;
