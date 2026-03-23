'use client';

import { AlertDialog as BaseAlertDialog } from '@base-ui-components/react/alert-dialog';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { styles, overlayAnimations } from './alert-dialog.styles';

// ── Types ──────────────────────────────────────────────────────────

interface AlertDialogRootProps extends BaseAlertDialog.Root.Props {}

interface AlertDialogBackdropProps extends Omit<BaseAlertDialog.Backdrop.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogPopupProps extends Omit<BaseAlertDialog.Popup.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogTitleProps extends Omit<BaseAlertDialog.Title.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogDescriptionProps extends Omit<BaseAlertDialog.Description.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogCloseProps extends Omit<BaseAlertDialog.Close.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AlertDialogActionsProps {
  children: React.ReactNode;
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function AlertDialogRoot(props: AlertDialogRootProps) {
  return <BaseAlertDialog.Root {...props} />;
}

function AlertDialogTrigger(props: BaseAlertDialog.Trigger.Props) {
  return <BaseAlertDialog.Trigger {...props} />;
}

function AlertDialogPortal(props: BaseAlertDialog.Portal.Props) {
  return <BaseAlertDialog.Portal {...props} />;
}

function AlertDialogBackdrop({ sx: overrideSx, ...props }: AlertDialogBackdropProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BaseAlertDialog.Backdrop
      {...stylex.props(
        styles.backdrop,
        shouldAnimate && overlayAnimations.backdrop,
        overrideSx,
      )}
      {...props}
    />
  );
}

function AlertDialogPopup({ sx: overrideSx, children, ...props }: AlertDialogPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BaseAlertDialog.Popup
      {...stylex.props(
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
      {...props}
    >
      {children}
    </BaseAlertDialog.Popup>
  );
}

function AlertDialogTitle({ sx: overrideSx, ...props }: AlertDialogTitleProps) {
  return (
    <BaseAlertDialog.Title
      {...stylex.props(styles.title, overrideSx)}
      {...props}
    />
  );
}

function AlertDialogDescription({ sx: overrideSx, ...props }: AlertDialogDescriptionProps) {
  return (
    <BaseAlertDialog.Description
      {...stylex.props(styles.description, overrideSx)}
      {...props}
    />
  );
}

function AlertDialogClose({ sx: overrideSx, ...props }: AlertDialogCloseProps) {
  return <BaseAlertDialog.Close {...props} />;
}

function AlertDialogActions({ children, sx: overrideSx }: AlertDialogActionsProps) {
  return (
    <div {...stylex.props(styles.actions, overrideSx)}>
      {children}
    </div>
  );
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
