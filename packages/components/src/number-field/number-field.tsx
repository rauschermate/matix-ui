'use client';

import { forwardRef } from 'react';
import { NumberField as BaseNumberField } from '@base-ui-components/react/number-field';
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

interface NumberFieldProps extends Omit<BaseNumberField.Root.Props, 'className'> {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const NumberField = forwardRef<HTMLDivElement, NumberFieldProps>(
  function NumberField({ sx: overrideSx, ...props }, ref) {
    return (
      <BaseNumberField.Root
        ref={ref}
        {...props}
        className={stylex.props(styles.root, overrideSx).className}
      >
        <BaseNumberField.Group
          className={(state) =>
            stylex.props(
              styles.group,
              state.focusVisible && styles.groupFocusVisible,
              animationStyles.transition,
            ).className
          }
        >
          <BaseNumberField.Decrement
            className={stylex.props(styles.button, styles.decrementButton).className}
            aria-label="Decrease value"
          >
            <MinusIcon />
          </BaseNumberField.Decrement>
          <BaseNumberField.Input
            className={stylex.props(styles.input).className}
          />
          <BaseNumberField.Increment
            className={stylex.props(styles.button, styles.incrementButton).className}
            aria-label="Increase value"
          >
            <PlusIcon />
          </BaseNumberField.Increment>
        </BaseNumberField.Group>
      </BaseNumberField.Root>
    );
  }
);
