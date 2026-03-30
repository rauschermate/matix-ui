'use client';

import { forwardRef, type ReactNode } from 'react';
import { Checkbox as CheckboxPrimitive } from '@base-ui-components/react/checkbox';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './checkbox.styles';

// ── Types ──────────────────────────────────────────────────────────

interface CheckboxProps extends Omit<CheckboxPrimitive.Root.Props, 'className'> {
  /** Label content rendered next to the checkbox */
  label?: ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Indicator Icons ─────────────────────────────────────────────────

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IndeterminateIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path d="M2 5H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ── Component ──────────────────────────────────────────────────────

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  function Checkbox({ label, sx: overrideSx, ...props }, ref) {
    return (
      <label {...stylex.props(styles.root)}>
        <CheckboxPrimitive.Root
          ref={ref}
          {...props}
          className={(state) =>
            stylex.props(
              styles.checkbox,
              (state.checked === true) && styles.checkboxChecked,
              (state.checked === 'mixed') && styles.checkboxIndeterminate,
              state.focusVisible && styles.checkboxFocusVisible,
              animationStyles.transition,
              overrideSx,
            ).className
          }
        >
          <CheckboxPrimitive.Indicator
            className={(state) =>
              stylex.props(styles.indicator).className
            }
            render={(indicatorProps, state) => (
              <span {...indicatorProps}>
                {state.indeterminate ? <IndeterminateIcon /> : <CheckIcon />}
              </span>
            )}
          />
        </CheckboxPrimitive.Root>
        {label != null && (
          <span {...stylex.props(styles.label)}>{label}</span>
        )}
      </label>
    );
  }
);
