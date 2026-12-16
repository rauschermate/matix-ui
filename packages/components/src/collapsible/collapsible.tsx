'use client';

import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { animationStyles } from '@matixui/core/animation/styles';
import { styles, overlayAnimations } from './collapsible.styles';
import { cx } from '../_utils/cx';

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
  return <CollapsiblePrimitive.Root {...props} {...cx(props, styles.root, overrideSx)} />;
}

// Base UI hands the trigger's className to a `render` element. With
// `render={<Button />}` the Button must own the look, so the trigger passes
// only `sx`. Both sets of rules carry the same id boost, so a merge would let
// stylesheet order pick the winner for each property.
function CollapsibleTrigger({ sx: overrideSx, ...props }: CollapsibleTriggerProps) {
  if (props.render !== undefined) {
    return <CollapsiblePrimitive.Trigger {...props} {...cx(props, overrideSx)} />;
  }
  return (
    <CollapsiblePrimitive.Trigger
      {...props}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.trigger,
          animationStyles.transition,
          styles.triggerFocusVisible,
          state.disabled && styles.triggerDisabled,
          overrideSx,
        ).className
      }
    />
  );
}

function CollapsiblePanel({ sx: overrideSx, ...props }: CollapsiblePanelProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <CollapsiblePrimitive.Panel
      {...props}
      {...cx(props, styles.panel, shouldAnimate && overlayAnimations.panel, overrideSx)}
    />
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Collapsible = {
  Root: CollapsibleRoot,
  Trigger: CollapsibleTrigger,
  Panel: CollapsiblePanel,
};
