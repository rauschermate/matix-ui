'use client';

import { Dialog as DialogPrimitive } from '@base-ui-components/react/dialog';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './dialog.styles';

// ── Types ──────────────────────────────────────────────────────────

interface DialogRootProps extends DialogPrimitive.Root.Props {}

interface DialogTriggerProps extends Omit<DialogPrimitive.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogBackdropProps extends Omit<DialogPrimitive.Backdrop.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogPopupProps extends Omit<DialogPrimitive.Popup.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogTitleProps extends Omit<DialogPrimitive.Title.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogDescriptionProps extends Omit<DialogPrimitive.Description.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogCloseProps extends Omit<DialogPrimitive.Close.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function DialogRoot(props: DialogRootProps) {
  return <DialogPrimitive.Root {...props} />;
}

function DialogTrigger({ sx: overrideSx, ...props }: DialogTriggerProps) {
  return (
    <DialogPrimitive.Trigger
      {...(overrideSx ? stylex.props(overrideSx) : {})}
      {...props}
    />
  );
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal {...props} />;
}

function DialogBackdrop({ sx: overrideSx, ...props }: DialogBackdropProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <DialogPrimitive.Backdrop
      {...stylex.props(
        styles.backdrop,
        shouldAnimate && overlayAnimations.backdrop,
        overrideSx,
      )}
      {...props}
    />
  );
}

function DialogPopup({ sx: overrideSx, children, ...props }: DialogPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <DialogPrimitive.Popup
      {...stylex.props(
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Popup>
  );
}

function DialogTitle({ sx: overrideSx, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      {...stylex.props(styles.title, overrideSx)}
      {...props}
    />
  );
}

function DialogDescription({ sx: overrideSx, ...props }: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      {...stylex.props(styles.description, overrideSx)}
      {...props}
    />
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function DialogClose({ sx: overrideSx, children, ...props }: DialogCloseProps) {
  return (
    <DialogPrimitive.Close
      aria-label={props['aria-label'] ?? 'Close dialog'}
      className={(state) =>
        stylex.props(
          styles.closeButton,
          animationStyles.transition,
          state.focusVisible && styles.closeButtonFocusVisible,
          overrideSx,
        ).className
      }
      {...props}
    >
      {children ?? <CloseIcon />}
    </DialogPrimitive.Close>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Portal: DialogPortal,
  Backdrop: DialogBackdrop,
  Popup: DialogPopup,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
};
