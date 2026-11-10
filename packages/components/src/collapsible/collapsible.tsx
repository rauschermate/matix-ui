'use client';

import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './collapsible.styles';

// ── Types ──────────────────────────────────────────────────────────

interface CollapsibleRootProps extends Omit<CollapsiblePrimitive.Root.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CollapsibleTriggerProps extends Omit<CollapsiblePrimitive.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CollapsiblePanelProps extends Omit<CollapsiblePrimitive.Panel.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function CollapsibleRoot({ sx: overrideSx, ...props }: CollapsibleRootProps) {
  return <CollapsiblePrimitive.Root {...stylex.props(styles.root, overrideSx)} {...props} />;
}

function CollapsibleTrigger({ sx: overrideSx, ...props }: CollapsibleTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger
      className={(state) =>
        stylex.props(
          styles.trigger,
          animationStyles.transition,
          styles.triggerFocusVisible,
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
    <CollapsiblePrimitive.Panel
      {...stylex.props(styles.panel, shouldAnimate && overlayAnimations.panel, overrideSx)}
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

// Named parts: React Server Components cannot read `Collapsible.Root` from a client reference.
export { CollapsibleRoot, CollapsibleTrigger, CollapsiblePanel };
