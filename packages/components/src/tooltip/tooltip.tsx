'use client';

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { overlayArrowProps } from '../_overlay-arrow/overlay-arrow';
import { styles, overlayAnimations } from './tooltip.styles';

// ── Types ──────────────────────────────────────────────────────────

interface TooltipRootProps extends TooltipPrimitive.Root.Props {}

interface TooltipTriggerProps extends TooltipPrimitive.Trigger.Props {}

interface TooltipPopupProps extends Omit<TooltipPrimitive.Popup.Props, 'className'> {
  /** Show arrow pointer. Default: true */
  arrow?: boolean;
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function TooltipRoot(props: TooltipRootProps) {
  return <TooltipPrimitive.Root {...props} />;
}

function TooltipTrigger({ delay = 200, closeDelay = 0, ...props }: TooltipTriggerProps) {
  return <TooltipPrimitive.Trigger delay={delay} closeDelay={closeDelay} {...props} />;
}

function TooltipPortal(props: TooltipPrimitive.Portal.Props) {
  return <TooltipPrimitive.Portal {...props} />;
}

function TooltipPositioner(props: TooltipPrimitive.Positioner.Props) {
  return (
    <TooltipPrimitive.Positioner className={stylex.props(styles.positioner).className} {...props} />
  );
}

function TooltipPopup({ sx: overrideSx, arrow = true, children, ...props }: TooltipPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <TooltipPrimitive.Popup
      {...stylex.props(styles.popup, shouldAnimate && overlayAnimations.popup, overrideSx)}
      {...props}
    >
      {arrow && <TooltipPrimitive.Arrow {...overlayArrowProps(styles.arrowTip)} />}
      {children}
    </TooltipPrimitive.Popup>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Tooltip = {
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Portal: TooltipPortal,
  Positioner: TooltipPositioner,
  Popup: TooltipPopup,
};

// Named parts: React Server Components cannot read `Tooltip.Root` from a client reference.
export { TooltipRoot, TooltipTrigger, TooltipPortal, TooltipPositioner, TooltipPopup };
