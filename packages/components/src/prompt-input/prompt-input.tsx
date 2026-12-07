'use client';

import {
  forwardRef,
  useRef,
  useSyncExternalStore,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentProps,
  type DragEvent,
  type FormEvent,
  type FormHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  type TextareaHTMLAttributes,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { IconButton } from '../icon-button/icon-button';
import { rootMarker, styles } from './prompt-input.styles';
import { cx } from '../_utils/cx';

type PromptInputStatus = 'ready' | 'submitted' | 'streaming' | 'error';

interface PromptInputMessage {
  /** The text of the textarea, as the user typed it. */
  text: string;
}

interface PromptInputRootProps extends Omit<
  FormHTMLAttributes<HTMLFormElement>,
  'className' | 'style' | 'onSubmit'
> {
  /**
   * `submitted` shows a spinner and `streaming` a stop button. In both, Enter
   * and the submit button do not submit.
   */
  status?: PromptInputStatus;
  /**
   * Called on Enter or a click on the submit button, when the text is not
   * empty or an attachment is present. The form does not navigate.
   */
  onSubmit?: (message: PromptInputMessage, event: FormEvent<HTMLFormElement>) => void;
  /** Called with the files from the attach button, a paste, or a drop on the box. */
  onFiles?: (files: File[]) => void;
  sx?: StyleXStyles;
}

interface PromptInputTextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'className' | 'style'
> {
  sx?: StyleXStyles;
}

interface PromptInputPartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface PromptInputAttachmentProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'className' | 'style' | 'children'
> {
  /** The file name. Long names end with an ellipsis. */
  name: string;
  /** An image URL for a thumbnail, such as an object URL of the file. */
  preview?: string;
  /** An icon for the file type, shown when there is no preview. Size it to `1em`. */
  icon?: ReactNode;
  /** Shows a remove button. */
  onRemove?: () => void;
  /** The name of the remove button. Defaults to "Remove" and the file name. */
  labels?: { remove?: string };
  sx?: StyleXStyles;
}

type IconButtonProps = ComponentProps<typeof IconButton>;

interface PromptInputAttachButtonProps extends Omit<IconButtonProps, 'aria-label' | 'children'> {
  /** The file types the picker accepts, as in `<input type="file">`. */
  accept?: string;
  /** Lets the user pick more than one file. */
  multiple?: boolean;
  /** Defaults to "Attach files". */
  'aria-label'?: string;
  /** A custom icon. Size it to `1em`. */
  children?: ReactNode;
}

interface PromptInputSubmitProps extends Omit<IconButtonProps, 'aria-label' | 'children'> {
  /** Called on a click while the status is `streaming`. The form does not submit. */
  onStop?: () => void;
  /** The accessible names of the button. */
  labels?: { send?: string; stop?: string };
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { send?: ReactNode; loading?: ReactNode; stop?: ReactNode };
}

const TEXTAREA = 'data-prompt-input-textarea';
const ATTACHMENT = 'data-prompt-input-attachment';
const FILE_INPUT = 'data-prompt-input-files';
const DRAGGING = 'data-dragging';
const INTERACTIVE = 'a,button,input,select,textarea,label,[tabindex],[contenteditable]';

// Local paths: an import from the shared icon set adds every icon to this entry.
const SEND_PATH = 'M12 19V5m-7 7 7-7 7 7';
const ATTACH_PATH =
  'm16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551';
const REMOVE_PATH = 'M18 6 6 18M6 6l12 12';

function Icon({ d, fill }: { d: string; fill?: boolean }) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

function filesOf(list: FileList | null | undefined): File[] {
  return list ? Array.from(list) : [];
}

function PromptInputRoot({
  status = 'ready',
  onSubmit,
  onFiles,
  onChange,
  onPaste,
  onMouseDown,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  sx: overrideSx,
  children,
  ...props
}: PromptInputRootProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitted' || status === 'streaming') return;
    const form = event.currentTarget;
    const text = form.querySelector<HTMLTextAreaElement>(`[${TEXTAREA}]`)?.value ?? '';
    if (!text.trim() && !form.querySelector(`[${ATTACHMENT}]`)) return;
    onSubmit?.({ text }, event);
  }

  // The change event of the hidden file input bubbles up to the form, so one
  // `onFiles` serves the attach button and a paste.
  function change(event: ChangeEvent<HTMLFormElement>) {
    onChange?.(event);
    const input = event.nativeEvent.target as HTMLInputElement;
    if (!input.hasAttribute(FILE_INPUT)) return;
    const files = filesOf(input.files);
    // Clears the input, so the user can pick the same file again.
    input.value = '';
    if (files.length > 0) onFiles?.(files);
  }

  function paste(event: ClipboardEvent<HTMLFormElement>) {
    onPaste?.(event);
    const files = filesOf(event.clipboardData?.files);
    if (event.defaultPrevented || !onFiles || files.length === 0) return;
    event.preventDefault();
    onFiles(files);
  }

  // Without `onFiles`, the box leaves a drop to the browser. The attribute
  // is set on the DOM, so a drag over the box renders nothing.
  function accepts(event: DragEvent<HTMLFormElement>) {
    const textarea = event.currentTarget.querySelector<HTMLTextAreaElement>(`[${TEXTAREA}]`);
    return !!onFiles && !textarea?.disabled && !!event.dataTransfer?.types.includes('Files');
  }

  // Each child fires its own enter and leave, and Safari sends a leave with
  // no `relatedTarget`. So a count of the enters tells when the drag is out.
  const depth = useRef(0);

  function dragEnter(event: DragEvent<HTMLFormElement>) {
    onDragEnter?.(event);
    if (event.defaultPrevented || !accepts(event)) return;
    event.preventDefault();
    depth.current += 1;
    event.currentTarget.setAttribute(DRAGGING, '');
  }

  function dragOver(event: DragEvent<HTMLFormElement>) {
    onDragOver?.(event);
    if (event.defaultPrevented || !accepts(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  function dragLeave(event: DragEvent<HTMLFormElement>) {
    onDragLeave?.(event);
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) event.currentTarget.removeAttribute(DRAGGING);
  }

  function drop(event: DragEvent<HTMLFormElement>) {
    onDrop?.(event);
    depth.current = 0;
    event.currentTarget.removeAttribute(DRAGGING);
    if (event.defaultPrevented || !accepts(event)) return;
    event.preventDefault();
    const files = filesOf(event.dataTransfer.files);
    if (files.length > 0) onFiles?.(files);
  }

  // A press on the empty area of the box focuses the textarea. The default
  // action would move focus to the body first, and the ring would flicker.
  function mouseDown(event: MouseEvent<HTMLFormElement>) {
    onMouseDown?.(event);
    if (event.defaultPrevented || (event.target as Element).closest(INTERACTIVE)) return;
    const textarea = event.currentTarget.querySelector<HTMLTextAreaElement>(`[${TEXTAREA}]`);
    if (!textarea || textarea.disabled) return;
    event.preventDefault();
    textarea.focus();
  }

  return (
    <form
      data-status={status}
      {...props}
      onSubmit={submit}
      onChange={change}
      onPaste={paste}
      onMouseDown={mouseDown}
      onDragEnter={dragEnter}
      onDragOver={dragOver}
      onDragLeave={dragLeave}
      onDrop={drop}
      className={cx(props, rootMarker, styles.root, overrideSx)}
    >
      {children}
      <span aria-hidden="true" {...stylex.props(styles.dropZone)} />
    </form>
  );
}

const PromptInputTextarea = forwardRef<HTMLTextAreaElement, PromptInputTextareaProps>(
  function PromptInputTextarea({ onKeyDown, sx: overrideSx, ...props }, ref) {
    function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
      onKeyDown?.(event);
      // keyCode 229 marks a key that an input method editor handles. Safari
      // sends Enter to end a composition after `isComposing` turns false.
      if (
        event.defaultPrevented ||
        event.key !== 'Enter' ||
        event.shiftKey ||
        event.nativeEvent.isComposing ||
        event.keyCode === 229
      ) {
        return;
      }
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }

    return (
      <textarea
        ref={ref}
        rows={1}
        aria-label={props['aria-labelledby'] ? undefined : 'Message'}
        {...{ [TEXTAREA]: '' }}
        {...props}
        onKeyDown={keyDown}
        className={cx(props, styles.textarea, overrideSx)}
      />
    );
  },
);

function PromptInputAttachments({ sx: overrideSx, ...props }: PromptInputPartProps) {
  return <div role="list" {...props} className={cx(props, styles.attachments, overrideSx)} />;
}

function PromptInputAttachment({
  name,
  preview,
  icon,
  onRemove,
  labels,
  sx: overrideSx,
  ...props
}: PromptInputAttachmentProps) {
  // The removed chip takes focus with it, so focus moves to the next chip,
  // the one before, or the textarea.
  function remove(event: MouseEvent<HTMLButtonElement>) {
    const item = event.currentTarget.closest(`[${ATTACHMENT}]`);
    const neighbor = item?.nextElementSibling ?? item?.previousElementSibling;
    const target =
      neighbor?.querySelector<HTMLElement>('button') ??
      item?.closest('form')?.querySelector<HTMLElement>(`[${TEXTAREA}]`);
    onRemove?.();
    target?.focus();
  }

  return (
    <div
      role="listitem"
      {...{ [ATTACHMENT]: '' }}
      {...props}
      className={cx(props, styles.attachment, overrideSx)}
    >
      {preview ? (
        <img src={preview} alt="" {...stylex.props(styles.thumbnail)} />
      ) : icon ? (
        <span aria-hidden="true" {...stylex.props(styles.fileIcon)}>
          {icon}
        </span>
      ) : null}
      <span title={name} {...stylex.props(styles.name)}>
        {name}
      </span>
      {onRemove && (
        <IconButton size="xs" aria-label={labels?.remove ?? `Remove ${name}`} onClick={remove}>
          <Icon d={REMOVE_PATH} />
        </IconButton>
      )}
    </div>
  );
}

function PromptInputToolbar({ sx: overrideSx, ...props }: PromptInputPartProps) {
  return <div {...props} className={cx(props, styles.toolbar, overrideSx)} />;
}

function PromptInputTools({ sx: overrideSx, ...props }: PromptInputPartProps) {
  return <div {...props} className={cx(props, styles.tools, overrideSx)} />;
}

function PromptInputAttachButton({
  accept,
  multiple = true,
  children,
  onClick,
  ...props
}: PromptInputAttachButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <IconButton
        size="sm"
        aria-label="Attach files"
        {...props}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) input.current?.click();
        }}
      >
        {children ?? <Icon d={ATTACH_PATH} />}
      </IconButton>
      <input
        ref={input}
        type="file"
        hidden
        tabIndex={-1}
        accept={accept}
        multiple={multiple}
        {...{ [FILE_INPUT]: '' }}
      />
    </>
  );
}

// Root owns the status and writes it to `data-status`. The icons read it
// through CSS. Only the accessible name needs it in JS, so the button reads
// the attribute of its form, and a MutationObserver reports each change.
function useFormStatus(ref: RefObject<HTMLButtonElement | null>): PromptInputStatus {
  return useSyncExternalStore(
    (notify) => {
      const form = ref.current?.form;
      if (!form) return () => {};
      const observer = new MutationObserver(notify);
      observer.observe(form, { attributeFilter: ['data-status'] });
      return () => observer.disconnect();
    },
    () => (ref.current?.form?.dataset.status as PromptInputStatus | undefined) ?? 'ready',
    () => 'ready',
  );
}

function PromptInputSubmit({
  onStop,
  labels,
  icons,
  onClick,
  sx: overrideSx,
  ...props
}: PromptInputSubmitProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const status = useFormStatus(ref);
  const { animate } = useMatixConfig();
  const motion = animate !== false && styles.iconTransition;

  function click(event: Parameters<NonNullable<typeof onClick>>[0]) {
    onClick?.(event);
    if (event.defaultPrevented || event.currentTarget.form?.dataset.status !== 'streaming') return;
    event.preventDefault();
    onStop?.();
  }

  return (
    <IconButton
      ref={ref}
      type="submit"
      variant="solid"
      size="sm"
      aria-label={status === 'streaming' ? (labels?.stop ?? 'Stop') : (labels?.send ?? 'Send')}
      aria-disabled={status === 'submitted' || undefined}
      {...props}
      onClick={click}
      sx={[styles.submit, overrideSx]}
    >
      <span {...stylex.props(styles.iconStack)}>
        <span {...stylex.props(styles.icon, motion, styles.send)}>
          {icons?.send ?? <Icon d={SEND_PATH} />}
        </span>
        <span {...stylex.props(styles.icon, motion, styles.loading)}>
          {icons?.loading ?? (
            <svg
              width="1em"
              height="1em"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              aria-hidden="true"
              {...stylex.props(styles.spinner)}
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          )}
        </span>
        <span {...stylex.props(styles.icon, motion, styles.stop)}>
          {icons?.stop ?? <Icon d="M7 7h10v10H7z" fill />}
        </span>
      </span>
    </IconButton>
  );
}

export const PromptInput = {
  Root: PromptInputRoot,
  Textarea: PromptInputTextarea,
  Attachments: PromptInputAttachments,
  Attachment: PromptInputAttachment,
  Toolbar: PromptInputToolbar,
  Tools: PromptInputTools,
  AttachButton: PromptInputAttachButton,
  Submit: PromptInputSubmit,
};

export type {
  PromptInputStatus,
  PromptInputMessage,
  PromptInputRootProps,
  PromptInputTextareaProps,
  PromptInputAttachmentProps,
  PromptInputAttachButtonProps,
  PromptInputSubmitProps,
};
