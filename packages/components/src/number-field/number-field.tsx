'use client';

import { forwardRef } from 'react';
import { NumberField as NumberFieldPrimitive } from '@base-ui-components/react/number-field';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './number-field.styles';

// ── Icons ──────────────────────────────────────────────────────────

function MinusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ── Types ──────────────────────────────────────────────────────────

interface NumberFieldProps extends Omit<NumberFieldPrimitive.Root.Props, 'className'> {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const NumberField = forwardRef<HTMLDivElement, NumberFieldProps>(
  function NumberField({ sx: overrideSx, ...props }, ref) {
    return (
      <NumberFieldPrimitive.Root
        ref={ref}
        {...props}
        className={stylex.props(styles.root, overrideSx).className}
      >
        <NumberFieldPrimitive.Group
          className={(state) =>
            stylex.props(
              styles.group,
              state.focusVisible && styles.groupFocusVisible,
              animationStyles.transition,
            ).className
          }
        >
          <NumberFieldPrimitive.Decrement
            className={stylex.props(styles.button, styles.decrementButton).className}
            aria-label="Decrease value"
          >
            <MinusIcon />
          </NumberFieldPrimitive.Decrement>
          <NumberFieldPrimitive.Input
            className={stylex.props(styles.input).className}
          />
          <NumberFieldPrimitive.Increment
            className={stylex.props(styles.button, styles.incrementButton).className}
            aria-label="Increase value"
          >
            <PlusIcon />
          </NumberFieldPrimitive.Increment>
        </NumberFieldPrimitive.Group>
      </NumberFieldPrimitive.Root>
    );
  }
);
