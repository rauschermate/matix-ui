'use client';

import type { ReactNode } from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { animationStyles } from '@matixui/core/animation/styles';
import { ChevronDownIcon } from '../_icons/icons';
import { styles, overlayAnimations } from './collapsible.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface CollapsibleRootProps extends Omit<CollapsiblePrimitive.Root.Props, 'className'> {
  sx?: StyleXStyles;
}

interface CollapsibleTriggerProps extends Omit<CollapsiblePrimitive.Trigger.Props, 'className'> {
  /**
   * Draws a chevron after the label that turns over while the panel is open.
   * Off by default. Ignored with `render`.
   */
  indicator?: boolean;
  /**
   * Replaces the built-in icons and turns the indicator on. Pass elements from your icon
   * library, with a size of `1em`.
   */
  icons?: { indicator?: ReactNode };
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
function CollapsibleTrigger({
  sx: overrideSx,
  indicator = false,
  icons,
  ...props
}: CollapsibleTriggerProps) {
  if (props.render !== undefined) {
    return <CollapsiblePrimitive.Trigger {...props} {...cx(props, overrideSx)} />;
  }
  const showIndicator = indicator || icons?.indicator != null;
  return (
    <CollapsiblePrimitive.Trigger
      render={
        showIndicator
          ? (renderProps, state) => (
              <button {...renderProps}>
                {renderProps.children}
                <span
                  data-collapsible-icon
                  {...stylex.props(styles.icon, state.open && styles.iconOpen)}
                >
                  {icons?.indicator ?? <ChevronDownIcon />}
                </span>
              </button>
            )
          : undefined
      }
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
