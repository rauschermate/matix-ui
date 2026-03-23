'use client';

import { Dialog as BaseDialog } from '@base-ui-components/react/dialog';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './dialog.styles';

// ── Types ──────────────────────────────────────────────────────────

interface DialogRootProps extends BaseDialog.Root.Props {}

interface DialogTriggerProps extends Omit<BaseDialog.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogBackdropProps extends Omit<BaseDialog.Backdrop.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogPopupProps extends Omit<BaseDialog.Popup.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogTitleProps extends Omit<BaseDialog.Title.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogDescriptionProps extends Omit<BaseDialog.Description.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DialogCloseProps extends Omit<BaseDialog.Close.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function DialogRoot(props: DialogRootProps) {
  return <BaseDialog.Root {...props} />;
}

function DialogTrigger({ sx: overrideSx, ...props }: DialogTriggerProps) {
  return (
    <BaseDialog.Trigger
      className={(state) =>
        stylex.props(
          animationStyles.transition,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function DialogPortal(props: BaseDialog.Portal.Props) {
  return <BaseDialog.Portal {...props} />;
}

function DialogBackdrop({ sx: overrideSx, ...props }: DialogBackdropProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BaseDialog.Backdrop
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
    <BaseDialog.Popup
      {...stylex.props(
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
      {...props}
    >
      {children}
    </BaseDialog.Popup>
  );
}

function DialogTitle({ sx: overrideSx, ...props }: DialogTitleProps) {
  return (
    <BaseDialog.Title
      {...stylex.props(styles.title, overrideSx)}
      {...props}
    />
  );
}

function DialogDescription({ sx: overrideSx, ...props }: DialogDescriptionProps) {
  return (
    <BaseDialog.Description
      {...stylex.props(styles.description, overrideSx)}
      {...props}
    />
  );
}

function DialogClose({ sx: overrideSx, ...props }: DialogCloseProps) {
  return (
    <BaseDialog.Close
      className={(state) =>
        stylex.props(
          styles.closeButton,
          animationStyles.transition,
          state.focusVisible && styles.closeButtonFocusVisible,
          overrideSx,
        ).className
      }
      {...props}
    />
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
