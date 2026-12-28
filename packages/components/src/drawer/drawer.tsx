'use client';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { animationStyles } from '@matixui/core/animation/styles';
import { XIcon } from '../_icons/icons';
import { styles, overlayAnimations } from './drawer.styles';
import { cx } from '../_utils/cx';
import { surfaceMarker, surfaceStyles } from '../_utils/surface.styles';

// ── Types ──────────────────────────────────────────────────────────

type DrawerSide = 'left' | 'right' | 'start' | 'end' | 'top' | 'bottom';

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
  start: styles.sideStart,
  end: styles.sideEnd,
  top: styles.sideTop,
  bottom: styles.sideBottom,
} as const;

const sideAnimation = {
  left: overlayAnimations.popupLeft,
  right: overlayAnimations.popupRight,
  start: overlayAnimations.popupStart,
  end: overlayAnimations.popupEnd,
  top: overlayAnimations.popupTop,
  bottom: overlayAnimations.popupBottom,
} as const;

// ── Sub-components ──────────────────────────────────────────────────

function DrawerRoot(props: DrawerRootProps) {
  return <DialogPrimitive.Root {...props} />;
}

function DrawerTrigger({ sx: overrideSx, ...props }: DrawerTriggerProps) {
  return <DialogPrimitive.Trigger {...props} {...cx(props, overrideSx)} />;
}

function DrawerPortal(props: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal {...props} />;
}

function DrawerBackdrop({ sx: overrideSx, ...props }: DrawerBackdropProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <DialogPrimitive.Backdrop
      {...props}
      {...cx(props, styles.backdrop, shouldAnimate && overlayAnimations.backdrop, overrideSx)}
    />
  );
}

function DrawerPopup({ side = 'end', sx: overrideSx, children, ...props }: DrawerPopupProps) {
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
        styles.popupBase,
        sidePlacement[side],
        shouldAnimate && sideAnimation[side],
        overrideSx,
      )}
    >
      {children}
    </DialogPrimitive.Popup>
  );
}

function DrawerTitle({ sx: overrideSx, ...props }: DrawerTitleProps) {
  return <DialogPrimitive.Title {...props} {...cx(props, styles.title, overrideSx)} />;
}

function DrawerDescription({ sx: overrideSx, ...props }: DrawerDescriptionProps) {
  return <DialogPrimitive.Description {...props} {...cx(props, styles.description, overrideSx)} />;
}

function DrawerClose({ sx: overrideSx, children, ...props }: DrawerCloseProps) {
  if (props.render !== undefined) {
    return (
      <DialogPrimitive.Close {...props} {...cx(props, overrideSx)}>
        {children}
      </DialogPrimitive.Close>
    );
  }
  return (
    <DialogPrimitive.Close
      aria-label={props['aria-label'] ?? (children == null ? 'Close drawer' : undefined)}
      {...props}
      {...cx(props, styles.closeButton, animationStyles.transition, overrideSx)}
    >
      {children ?? <XIcon size={14} />}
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
