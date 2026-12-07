import { Confirmation } from './confirmation';

export { Confirmation };
export type { ConfirmationState } from './confirmation';

// RSC cannot read `Confirmation.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const ConfirmationRoot: typeof Confirmation.Root = Confirmation.Root;
export const ConfirmationTitle: typeof Confirmation.Title = Confirmation.Title;
export const ConfirmationRequest: typeof Confirmation.Request = Confirmation.Request;
export const ConfirmationAccepted: typeof Confirmation.Accepted = Confirmation.Accepted;
export const ConfirmationRejected: typeof Confirmation.Rejected = Confirmation.Rejected;
export const ConfirmationActions: typeof Confirmation.Actions = Confirmation.Actions;
export const ConfirmationAction: typeof Confirmation.Action = Confirmation.Action;
