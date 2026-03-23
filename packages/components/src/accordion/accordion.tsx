'use client';

import { Accordion as BaseAccordion } from '@base-ui-components/react/accordion';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { animationStyles } from '@matix/core/animation/styles';
import { styles, overlayAnimations } from './accordion.styles';

// ── Types ──────────────────────────────────────────────────────────

interface AccordionRootProps extends Omit<BaseAccordion.Root.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AccordionItemProps extends Omit<BaseAccordion.Item.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AccordionHeaderProps extends Omit<BaseAccordion.Header.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AccordionTriggerProps extends Omit<BaseAccordion.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface AccordionPanelProps extends Omit<BaseAccordion.Panel.Props, 'className'> {
  sx?: StyleXStyles;
}

// ── Sub-components ──────────────────────────────────────────────────

function AccordionRoot({ sx: overrideSx, ...props }: AccordionRootProps) {
  return (
    <BaseAccordion.Root
      {...stylex.props(styles.root, overrideSx)}
      {...props}
    />
  );
}

function AccordionItem({ sx: overrideSx, ...props }: AccordionItemProps) {
  return (
    <BaseAccordion.Item
      {...stylex.props(styles.item, overrideSx)}
      {...props}
    />
  );
}

function AccordionHeader({ sx: overrideSx, ...props }: AccordionHeaderProps) {
  return (
    <BaseAccordion.Header
      {...stylex.props(styles.header, overrideSx)}
      {...props}
    />
  );
}

function AccordionTrigger({ sx: overrideSx, children, ...props }: AccordionTriggerProps) {
  return (
    <BaseAccordion.Trigger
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
    >
      {children}
      {/* Chevron icon — pure SVG, rotates via CSS */}
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...stylex.props(
          styles.icon,
          // State-aware rotation — we can't use sxState here so inline via className trick
        )}
        data-accordion-icon
      >
        <path
          d="M4 6L8 10L12 6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </BaseAccordion.Trigger>
  );
}

function AccordionPanel({ sx: overrideSx, children, ...props }: AccordionPanelProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  return (
    <BaseAccordion.Panel
      {...stylex.props(
        styles.panel,
        shouldAnimate && overlayAnimations.panel,
        overrideSx,
      )}
      {...props}
    >
      <div {...stylex.props(styles.panelContent)}>
        {children}
      </div>
    </BaseAccordion.Panel>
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
