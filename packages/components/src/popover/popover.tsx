'use client';

import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { animationStyles } from '@matixui/core/animation/styles';
import { overlayArrowProps } from '../_overlay-arrow/overlay-arrow';
import { XIcon } from '../_icons/icons';
import { styles, overlayAnimations } from './popover.styles';
import { cx } from '../_utils/cx';
import { surfaceMarker, surfaceStyles } from '../_utils/surface.styles';

// ── Types ──────────────────────────────────────────────────────────

interface PopoverRootProps extends PopoverPrimitive.Root.Props {}

interface PopoverTriggerProps extends Omit<PopoverPrimitive.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PopoverPopupProps extends Omit<PopoverPrimitive.Popup.Props, 'className'> {
  /** Show arrow pointer. Default: false */
  arrow?: boolean;
  sx?: StyleXStyles;
}

interface PopoverTitleProps extends Omit<PopoverPrimitive.Title.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PopoverDescriptionProps extends Omit<PopoverPrimitive.Description.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PopoverCloseProps extends Omit<PopoverPrimitive.Close.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function PopoverRoot(props: PopoverRootProps) {
  return <PopoverPrimitive.Root {...props} />;
}

function PopoverTrigger({ sx: overrideSx, ...props }: PopoverTriggerProps) {
  return <PopoverPrimitive.Trigger {...props} {...cx(props, overrideSx)} />;
}

function PopoverPortal(props: PopoverPrimitive.Portal.Props) {
  return <PopoverPrimitive.Portal {...props} />;
}

function PopoverPositioner(props: PopoverPrimitive.Positioner.Props) {
  return <PopoverPrimitive.Positioner {...props} {...cx(props, styles.positioner)} />;
}

function PopoverPopup({ sx: overrideSx, arrow = false, children, ...props }: PopoverPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <PopoverPrimitive.Popup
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
      {arrow && <PopoverPrimitive.Arrow {...overlayArrowProps(styles.arrowTip)} />}
      {children}
    </PopoverPrimitive.Popup>
  );
}

function PopoverTitle({ sx: overrideSx, ...props }: PopoverTitleProps) {
  return <PopoverPrimitive.Title {...props} {...cx(props, styles.title, overrideSx)} />;
}

function PopoverDescription({ sx: overrideSx, ...props }: PopoverDescriptionProps) {
  return <PopoverPrimitive.Description {...props} {...cx(props, styles.description, overrideSx)} />;
}

// The built-in styles make Close a corner icon button. A `render` element, such
// as a Button, brings its own styles, so Close passes only `sx`.
function PopoverClose({ sx: overrideSx, render, children, ...props }: PopoverCloseProps) {
  if (render) {
    return (
      <PopoverPrimitive.Close render={render} {...props} {...cx(props, overrideSx)}>
        {children}
      </PopoverPrimitive.Close>
    );
  }
  return (
    <PopoverPrimitive.Close
      aria-label={props['aria-label'] ?? (children == null ? 'Close popover' : undefined)}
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
    </PopoverPrimitive.Close>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Portal: PopoverPortal,
  Positioner: PopoverPositioner,
  Popup: PopoverPopup,
  Title: PopoverTitle,
  Description: PopoverDescription,
  Close: PopoverClose,
};
