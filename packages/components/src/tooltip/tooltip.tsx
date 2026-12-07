'use client';

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { overlayArrowProps } from '../_overlay-arrow/overlay-arrow';
import { styles, overlayAnimations } from './tooltip.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface TooltipRootProps extends TooltipPrimitive.Root.Props {}

interface TooltipTriggerProps extends TooltipPrimitive.Trigger.Props {}

interface TooltipPopupProps extends Omit<TooltipPrimitive.Popup.Props, 'className'> {
  /** Show arrow pointer. Default: true */
  arrow?: boolean;
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

// Within a provider, a tooltip opens at once when another one closed a moment ago.
function TooltipProvider(props: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider {...props} />;
}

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
  return <TooltipPrimitive.Positioner {...props} className={cx(props, styles.positioner)} />;
}

function TooltipPopup({ sx: overrideSx, arrow = true, children, ...props }: TooltipPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <TooltipPrimitive.Popup
      {...props}
      className={cx(props, styles.popup, shouldAnimate && overlayAnimations.popup, overrideSx)}
    >
      {arrow && <TooltipPrimitive.Arrow {...overlayArrowProps(styles.arrowTip)} />}
      {children}
    </TooltipPrimitive.Popup>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Tooltip = {
  Provider: TooltipProvider,
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Portal: TooltipPortal,
  Positioner: TooltipPositioner,
  Popup: TooltipPopup,
};
