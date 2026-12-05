'use client';

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { animationStyles } from '@matixui/core/animation/styles';
import { XIcon } from '../_icons/icons';
import { styles, overlayAnimations } from './alert-dialog.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface AlertDialogRootProps extends AlertDialogPrimitive.Root.Props {}

interface AlertDialogBackdropProps extends Omit<AlertDialogPrimitive.Backdrop.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogPopupProps extends Omit<AlertDialogPrimitive.Popup.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogTitleProps extends Omit<AlertDialogPrimitive.Title.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogDescriptionProps extends Omit<
  AlertDialogPrimitive.Description.Props,
  'className'
> {
  sx?: StyleXStyles;
}

interface AlertDialogCloseProps extends Omit<AlertDialogPrimitive.Close.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogActionsProps {
  children: React.ReactNode;
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function AlertDialogRoot(props: AlertDialogRootProps) {
  return <AlertDialogPrimitive.Root {...props} />;
}

function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props) {
  return <AlertDialogPrimitive.Trigger {...props} />;
}

function AlertDialogPortal(props: AlertDialogPrimitive.Portal.Props) {
  return <AlertDialogPrimitive.Portal {...props} />;
}

function AlertDialogBackdrop({ sx: overrideSx, ...props }: AlertDialogBackdropProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <AlertDialogPrimitive.Backdrop
      {...props}
      className={cx(
        props,
        styles.backdrop,
        shouldAnimate && overlayAnimations.backdrop,
        overrideSx,
      )}
    />
  );
}

function AlertDialogPopup({ sx: overrideSx, children, ...props }: AlertDialogPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <AlertDialogPrimitive.Popup
      {...props}
      className={cx(props, styles.popup, shouldAnimate && overlayAnimations.popup, overrideSx)}
    >
      {children}
    </AlertDialogPrimitive.Popup>
  );
}

function AlertDialogTitle({ sx: overrideSx, ...props }: AlertDialogTitleProps) {
  return <AlertDialogPrimitive.Title {...props} className={cx(props, styles.title, overrideSx)} />;
}

function AlertDialogDescription({ sx: overrideSx, ...props }: AlertDialogDescriptionProps) {
  return (
    <AlertDialogPrimitive.Description
      {...props}
      className={cx(props, styles.description, overrideSx)}
    />
  );
}

function AlertDialogClose({ sx: overrideSx, children, ...props }: AlertDialogCloseProps) {
  if (children !== undefined || props.render !== undefined) {
    return (
      <AlertDialogPrimitive.Close {...props} className={cx(props, overrideSx)}>
        {children}
      </AlertDialogPrimitive.Close>
    );
  }
  return (
    <AlertDialogPrimitive.Close
      aria-label={props['aria-label'] ?? 'Close dialog'}
      {...props}
      className={() =>
        cx(
          props,
          styles.closeButton,
          animationStyles.transition,
          styles.closeButtonFocusVisible,
          overrideSx,
        )
      }
    >
      <XIcon size={14} />
    </AlertDialogPrimitive.Close>
  );
}

function AlertDialogActions({ children, sx: overrideSx }: AlertDialogActionsProps) {
  return <div {...stylex.props(styles.actions, overrideSx)}>{children}</div>;
}

// ── Compound export ─────────────────────────────────────────────────

export const AlertDialog = {
  Root: AlertDialogRoot,
  Trigger: AlertDialogTrigger,
  Portal: AlertDialogPortal,
  Backdrop: AlertDialogBackdrop,
  Popup: AlertDialogPopup,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Close: AlertDialogClose,
  Actions: AlertDialogActions,
};
