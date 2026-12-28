'use client';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { animationStyles } from '@matixui/core/animation/styles';
import { XIcon } from '../_icons/icons';
import { styles, overlayAnimations } from './dialog.styles';
import { cx } from '../_utils/cx';
import { surfaceMarker, surfaceStyles } from '../_utils/surface.styles';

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
  return <DialogPrimitive.Trigger {...props} {...cx(props, overrideSx)} />;
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal {...props} />;
}

function DialogBackdrop({ sx: overrideSx, ...props }: DialogBackdropProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <DialogPrimitive.Backdrop
      {...props}
      {...cx(props, styles.backdrop, shouldAnimate && overlayAnimations.backdrop, overrideSx)}
    />
  );
}

function DialogPopup({ sx: overrideSx, children, ...props }: DialogPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <DialogPrimitive.Popup
      {...props}
      data-surface=""
      {...cx(
        props,
        surfaceMarker,
        surfaceStyles.controls,
        surfaceStyles.panels,
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
    >
      {children}
    </DialogPrimitive.Popup>
  );
}

function DialogTitle({ sx: overrideSx, ...props }: DialogTitleProps) {
  return <DialogPrimitive.Title {...props} {...cx(props, styles.title, overrideSx)} />;
}

function DialogDescription({ sx: overrideSx, ...props }: DialogDescriptionProps) {
  return <DialogPrimitive.Description {...props} {...cx(props, styles.description, overrideSx)} />;
}

function DialogClose({ sx: overrideSx, children, ...props }: DialogCloseProps) {
  if (props.render !== undefined) {
    return (
      <DialogPrimitive.Close {...props} {...cx(props, overrideSx)}>
        {children}
      </DialogPrimitive.Close>
    );
  }
  return (
    <DialogPrimitive.Close
      aria-label={props['aria-label'] ?? (children == null ? 'Close dialog' : undefined)}
      {...props}
      style={cx(props, overrideSx).style}
      className={() =>
        cx(
          props,
          styles.closeButton,
          animationStyles.transition,
          styles.closeButtonFocusVisible,
          overrideSx,
        ).className
      }
    >
      {children ?? <XIcon size={14} />}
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
