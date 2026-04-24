'use client';

import { Dialog as DialogPrimitive } from '@base-ui-components/react/dialog';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './drawer.styles';

// ── Types ──────────────────────────────────────────────────────────

type DrawerSide = 'left' | 'right' | 'top' | 'bottom';

interface DrawerRootProps extends DialogPrimitive.Root.Props {}

interface DrawerTriggerProps extends Omit<DialogPrimitive.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DrawerBackdropProps extends Omit<DialogPrimitive.Backdrop.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DrawerPopupProps extends Omit<DialogPrimitive.Popup.Props, 'className'> {
  /** Which edge the drawer slides in from */
  side?: DrawerSide;
  sx?: StyleXStyles;
}

interface DrawerTitleProps extends Omit<DialogPrimitive.Title.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DrawerDescriptionProps extends Omit<DialogPrimitive.Description.Props, 'className'> {
  sx?: StyleXStyles;
}

interface DrawerCloseProps extends Omit<DialogPrimitive.Close.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Side → style + animation lookup ────────────────────────────────
//
// Static maps declared at module scope — no per-render allocation. Keys map
// to prebuilt StyleX class references so the hot render path is just a
// property read + spread.

const sidePlacement = {
  left: styles.sideLeft,
  right: styles.sideRight,
  top: styles.sideTop,
  bottom: styles.sideBottom,
} as const;

const sideAnimation = {
  left: overlayAnimations.popupLeft,
  right: overlayAnimations.popupRight,
  top: overlayAnimations.popupTop,
  bottom: overlayAnimations.popupBottom,
} as const;

// ── Sub-components ──────────────────────────────────────────────────

function DrawerRoot(props: DrawerRootProps) {
  return <DialogPrimitive.Root {...props} />;
}

function DrawerTrigger({ sx: overrideSx, ...props }: DrawerTriggerProps) {
  return (
    <DialogPrimitive.Trigger
      {...(overrideSx ? stylex.props(overrideSx) : {})}
      {...props}
    />
  );
}

function DrawerPortal(props: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal {...props} />;
}

function DrawerBackdrop({ sx: overrideSx, ...props }: DrawerBackdropProps) {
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

function DrawerPopup({
  side = 'right',
  sx: overrideSx,
  children,
  ...props
}: DrawerPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <DialogPrimitive.Popup
      {...stylex.props(
        styles.popupBase,
        sidePlacement[side],
        shouldAnimate && sideAnimation[side],
        overrideSx,
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Popup>
  );
}

function DrawerTitle({ sx: overrideSx, ...props }: DrawerTitleProps) {
  return (
    <DialogPrimitive.Title
      {...stylex.props(styles.title, overrideSx)}
      {...props}
    />
  );
}

function DrawerDescription({ sx: overrideSx, ...props }: DrawerDescriptionProps) {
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

function DrawerClose({ sx: overrideSx, children, ...props }: DrawerCloseProps) {
  return (
    <DialogPrimitive.Close
      aria-label={props['aria-label'] ?? 'Close drawer'}
      {...stylex.props(styles.closeButton, animationStyles.transition, overrideSx)}
      {...props}
    >
      {children ?? <CloseIcon />}
    </DialogPrimitive.Close>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Drawer = {
  Root: DrawerRoot,
  Trigger: DrawerTrigger,
  Portal: DrawerPortal,
  Backdrop: DrawerBackdrop,
  Popup: DrawerPopup,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Close: DrawerClose,
};
