'use client';

import { Tooltip as BaseTooltip } from '@base-ui-components/react/tooltip';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { styles, overlayAnimations } from './tooltip.styles';

// ── Types ──────────────────────────────────────────────────────────

interface TooltipRootProps extends BaseTooltip.Root.Props {}

interface TooltipTriggerProps extends BaseTooltip.Trigger.Props {}

interface TooltipPopupProps extends Omit<BaseTooltip.Popup.Props, 'className'> {
  /** Show arrow pointer. Default: true */
  arrow?: boolean;
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function TooltipRoot({ delay = 500, closeDelay = 0, ...props }: TooltipRootProps) {
  return <BaseTooltip.Root delay={delay} closeDelay={closeDelay} {...props} />;
}

function TooltipTrigger(props: TooltipTriggerProps) {
  return <BaseTooltip.Trigger {...props} />;
}

function TooltipPortal(props: BaseTooltip.Portal.Props) {
  return <BaseTooltip.Portal {...props} />;
}

function TooltipPositioner(props: BaseTooltip.Positioner.Props) {
  return <BaseTooltip.Positioner {...props} />;
}

function TooltipPopup({ sx: overrideSx, arrow = true, children, ...props }: TooltipPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BaseTooltip.Popup
      {...stylex.props(
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
      {...props}
    >
      {arrow && <BaseTooltip.Arrow {...stylex.props(styles.arrow)} />}
      {children}
    </BaseTooltip.Popup>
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
