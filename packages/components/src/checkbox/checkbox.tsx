'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { Checkbox as CheckboxPrimitive } from '@base-ui-components/react/checkbox';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { CheckIcon, MinusIcon } from '../_icons/icons';
import { styles } from './checkbox.styles';

// ── Types ──────────────────────────────────────────────────────────

interface CheckboxProps extends Omit<CheckboxPrimitive.Root.Props, 'className'> {
  /** Label content rendered next to the checkbox */
  label?: ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Checkbox = forwardRef<HTMLElement, CheckboxProps>(
  function Checkbox({ label, sx: overrideSx, ...props }, ref) {
    // The root renders role="checkbox" on a non-labelable element, so the
    // <label> wrapper alone gives it no accessible name — associate explicitly.
    const labelId = useId();
    return (
      <label {...stylex.props(styles.root)}>
        <CheckboxPrimitive.Root
          ref={ref}
          aria-labelledby={label != null ? labelId : undefined}
          {...props}
          className={(state) =>
            stylex.props(
              styles.checkbox,
              state.checked && !state.indeterminate && styles.checkboxChecked,
              state.indeterminate && styles.checkboxIndeterminate,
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
                {state.indeterminate ? <MinusIcon size={10} /> : <CheckIcon size={10} />}
              </span>
            )}
          />
        </CheckboxPrimitive.Root>
        {label != null && (
          <span id={labelId} {...stylex.props(styles.label)}>{label}</span>
        )}
      </label>
    );
  }
);
