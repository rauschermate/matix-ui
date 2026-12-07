import { PromptInput } from './prompt-input';

export { PromptInput };
export type {
  PromptInputStatus,
  PromptInputMessage,
  PromptInputRootProps,
  PromptInputTextareaProps,
  PromptInputAttachmentProps,
  PromptInputAttachButtonProps,
  PromptInputSubmitProps,
} from './prompt-input';

// RSC cannot read `PromptInput.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const PromptInputRoot: typeof PromptInput.Root = PromptInput.Root;
export const PromptInputTextarea: typeof PromptInput.Textarea = PromptInput.Textarea;
export const PromptInputAttachments: typeof PromptInput.Attachments = PromptInput.Attachments;
export const PromptInputAttachment: typeof PromptInput.Attachment = PromptInput.Attachment;
export const PromptInputToolbar: typeof PromptInput.Toolbar = PromptInput.Toolbar;
export const PromptInputTools: typeof PromptInput.Tools = PromptInput.Tools;
export const PromptInputAttachButton: typeof PromptInput.AttachButton = PromptInput.AttachButton;
export const PromptInputSubmit: typeof PromptInput.Submit = PromptInput.Submit;
