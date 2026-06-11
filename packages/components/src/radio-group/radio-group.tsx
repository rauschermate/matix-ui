'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui-components/react/radio-group';
import { Radio as RadioPrimitive } from '@base-ui-components/react/radio';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './radio-group.styles';

// ── Types ──────────────────────────────────────────────────────────

interface RadioOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

interface RadioGroupProps extends Omit<RadioGroupPrimitive.Props, 'className'> {
  options?: RadioOption[];
  orientation?: 'vertical' | 'horizontal';
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

interface RadioItemProps extends Omit<RadioPrimitive.Root.Props, 'className'> {
  label?: ReactNode;
  sx?: StyleXStyles;
}

// ── RadioItem ──────────────────────────────────────────────────────

export const RadioItem = forwardRef<HTMLElement, RadioItemProps>(
  function RadioItem({ label, sx: overrideSx, ...props }, ref) {
    // role="radio" sits on a non-labelable element — the <label> wrapper
    // alone gives it no accessible name, so associate explicitly.
    const labelId = useId();
    return (
      <label {...stylex.props(styles.item)}>
        <RadioPrimitive.Root
          ref={ref}
          aria-labelledby={label != null ? labelId : undefined}
          {...props}
          className={(state) =>
            stylex.props(
              styles.radio,
              state.checked && styles.radioChecked,
              state.focusVisible && styles.radioFocusVisible,
              state.disabled && styles.radioDisabled,
              animationStyles.transition,
              overrideSx,
            ).className
          }
        >
          <RadioPrimitive.Indicator
            className={(state) =>
              stylex.props(
                styles.indicator,
                state.checked && styles.indicatorChecked,
              ).className
            }
          />
        </RadioPrimitive.Root>
        {label != null && (
          <span id={labelId} {...stylex.props(styles.label)}>{label}</span>
        )}
      </label>
    );
  }
);

// ── RadioGroup ─────────────────────────────────────────────────────

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  function RadioGroup(
    { options, orientation = 'vertical', sx: overrideSx, children, ...props },
    ref
  ) {
    return (
      <RadioGroupPrimitive
        ref={ref}
        {...props}
        className={stylex.props(
          styles.root,
          orientation === 'horizontal' && styles.rootHorizontal,
          overrideSx,
        ).className}
      >
        {options != null
          ? options.map((opt) => (
              <RadioItem
                key={opt.value}
                value={opt.value}
                label={opt.label}
                disabled={opt.disabled}
              />
            ))
          : children}
      </RadioGroupPrimitive>
    );
  }
);
