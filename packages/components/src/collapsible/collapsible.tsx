'use client';

import { Collapsible as BaseCollapsible } from '@base-ui-components/react/collapsible';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './collapsible.styles';

// ── Types ──────────────────────────────────────────────────────────

interface CollapsibleRootProps extends Omit<BaseCollapsible.Root.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CollapsibleTriggerProps extends Omit<BaseCollapsible.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CollapsiblePanelProps extends Omit<BaseCollapsible.Panel.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function CollapsibleRoot({ sx: overrideSx, ...props }: CollapsibleRootProps) {
  return (
    <BaseCollapsible.Root
      {...stylex.props(styles.root, overrideSx)}
      {...props}
    />
  );
}

function CollapsibleTrigger({ sx: overrideSx, ...props }: CollapsibleTriggerProps) {
  return (
    <BaseCollapsible.Trigger
      className={(state) =>
        stylex.props(
          styles.trigger,
          animationStyles.transition,
          state.focusVisible && styles.triggerFocusVisible,
          state.disabled && styles.triggerDisabled,
          overrideSx,
        ).className
      }
      {...props}
    />
  );
}

function CollapsiblePanel({ sx: overrideSx, ...props }: CollapsiblePanelProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BaseCollapsible.Panel
      {...stylex.props(
        styles.panel,
        shouldAnimate && overlayAnimations.panel,
        overrideSx,
      )}
      {...props}
    />
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Collapsible = {
  Root: CollapsibleRoot,
  Trigger: CollapsibleTrigger,
  Panel: CollapsiblePanel,
};
