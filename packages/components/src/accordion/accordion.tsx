'use client';

import type { ReactNode } from 'react';
import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { animationStyles } from '@matixui/core/animation/styles';
import { ChevronDownIcon } from '../_icons/icons';
import { styles, overlayAnimations } from './accordion.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface AccordionRootProps extends Omit<AccordionPrimitive.Root.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AccordionItemProps extends Omit<AccordionPrimitive.Item.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AccordionHeaderProps extends Omit<AccordionPrimitive.Header.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AccordionTriggerProps extends Omit<AccordionPrimitive.Trigger.Props, 'className'> {
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { indicator?: ReactNode };
  sx?: StyleXStyles;
}

interface AccordionPanelProps extends Omit<AccordionPrimitive.Panel.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function AccordionRoot({ sx: overrideSx, ...props }: AccordionRootProps) {
  return <AccordionPrimitive.Root {...props} {...cx(props, styles.root, overrideSx)} />;
}

function AccordionItem({ sx: overrideSx, ...props }: AccordionItemProps) {
  return <AccordionPrimitive.Item {...props} {...cx(props, styles.item, overrideSx)} />;
}

function AccordionHeader({ sx: overrideSx, ...props }: AccordionHeaderProps) {
  return <AccordionPrimitive.Header {...props} {...cx(props, styles.header, overrideSx)} />;
}

function AccordionTrigger({ sx: overrideSx, children, icons, ...props }: AccordionTriggerProps) {
  return (
    <AccordionPrimitive.Trigger
      render={(renderProps, state) => (
        <button {...renderProps}>
          {renderProps.children}
          <span data-accordion-icon {...stylex.props(styles.icon, state.open && styles.iconOpen)}>
            {icons?.indicator ?? <ChevronDownIcon />}
          </span>
        </button>
      )}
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
    >
      {children}
    </AccordionPrimitive.Trigger>
  );
}

function AccordionPanel({ sx: overrideSx, children, ...props }: AccordionPanelProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <AccordionPrimitive.Panel
      {...props}
      {...cx(props, styles.panel, shouldAnimate && overlayAnimations.panel, overrideSx)}
    >
      <div {...stylex.props(styles.panelContent)}>{children}</div>
    </AccordionPrimitive.Panel>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Header: AccordionHeader,
  Trigger: AccordionTrigger,
  Panel: AccordionPanel,
};
