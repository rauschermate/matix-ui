import { PreviewCard } from './preview-card';

export { PreviewCard };
export type {
  PreviewCardRootProps,
  PreviewCardTriggerProps,
  PreviewCardPositionerProps,
  PreviewCardPopupProps,
} from './preview-card';

// RSC cannot read `PreviewCard.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const PreviewCardRoot: typeof PreviewCard.Root = PreviewCard.Root;
export const PreviewCardTrigger: typeof PreviewCard.Trigger = PreviewCard.Trigger;
export const PreviewCardPortal: typeof PreviewCard.Portal = PreviewCard.Portal;
export const PreviewCardPositioner: typeof PreviewCard.Positioner = PreviewCard.Positioner;
export const PreviewCardPopup: typeof PreviewCard.Popup = PreviewCard.Popup;
