'use client';

import { Popover as PopoverPrimitive } from '@base-ui-components/react/popover';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './popover.styles';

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
  return (
    <PopoverPrimitive.Trigger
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

function PopoverPortal(props: PopoverPrimitive.Portal.Props) {
  return <PopoverPrimitive.Portal {...props} />;
}

function PopoverPositioner(props: PopoverPrimitive.Positioner.Props) {
  return <PopoverPrimitive.Positioner {...props} />;
}

function PopoverPopup({ sx: overrideSx, arrow = false, children, ...props }: PopoverPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <PopoverPrimitive.Popup
      {...stylex.props(
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
      {...props}
    >
      {arrow && (
        <PopoverPrimitive.Arrow
          {...stylex.props(styles.arrow)}
        />
      )}
      {children}
    </PopoverPrimitive.Popup>
  );
}

function PopoverTitle({ sx: overrideSx, ...props }: PopoverTitleProps) {
  return (
    <PopoverPrimitive.Title
      {...stylex.props(styles.title, overrideSx)}
      {...props}
    />
  );
}

function PopoverDescription({ sx: overrideSx, ...props }: PopoverDescriptionProps) {
  return (
    <PopoverPrimitive.Description
      {...stylex.props(styles.description, overrideSx)}
      {...props}
    />
  );
}

function PopoverClose({ sx: overrideSx, ...props }: PopoverCloseProps) {
  return (
    <PopoverPrimitive.Close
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
