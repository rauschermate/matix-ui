'use client';

import { Popover as BasePopover } from '@base-ui-components/react/popover';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './popover.styles';

// ── Types ──────────────────────────────────────────────────────────

interface PopoverRootProps extends BasePopover.Root.Props {}

interface PopoverTriggerProps extends Omit<BasePopover.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PopoverPopupProps extends Omit<BasePopover.Popup.Props, 'className'> {
  /** Show arrow pointer. Default: false */
  arrow?: boolean;
  sx?: StyleXStyles;
}

interface PopoverTitleProps extends Omit<BasePopover.Title.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PopoverDescriptionProps extends Omit<BasePopover.Description.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PopoverCloseProps extends Omit<BasePopover.Close.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function PopoverRoot(props: PopoverRootProps) {
  return <BasePopover.Root {...props} />;
}

function PopoverTrigger({ sx: overrideSx, ...props }: PopoverTriggerProps) {
  return (
    <BasePopover.Trigger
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

function PopoverPortal(props: BasePopover.Portal.Props) {
  return <BasePopover.Portal {...props} />;
}

function PopoverPositioner(props: BasePopover.Positioner.Props) {
  return <BasePopover.Positioner {...props} />;
}

function PopoverPopup({ sx: overrideSx, arrow = false, children, ...props }: PopoverPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BasePopover.Popup
      {...stylex.props(
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
      {...props}
    >
      {arrow && (
        <BasePopover.Arrow
          {...stylex.props(styles.arrow)}
        />
      )}
      {children}
    </BasePopover.Popup>
  );
}

function PopoverTitle({ sx: overrideSx, ...props }: PopoverTitleProps) {
  return (
    <BasePopover.Title
      {...stylex.props(styles.title, overrideSx)}
      {...props}
    />
  );
}

function PopoverDescription({ sx: overrideSx, ...props }: PopoverDescriptionProps) {
  return (
    <BasePopover.Description
      {...stylex.props(styles.description, overrideSx)}
      {...props}
    />
  );
}

function PopoverClose({ sx: overrideSx, ...props }: PopoverCloseProps) {
  return (
    <BasePopover.Close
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
