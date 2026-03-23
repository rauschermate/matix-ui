'use client';

import { forwardRef, type ReactNode } from 'react';
import { RadioGroup as BaseRadioGroup } from '@base-ui-components/react/radio-group';
import { Radio as BaseRadio } from '@base-ui-components/react/radio';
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

interface RadioGroupProps extends Omit<BaseRadioGroup.Props, 'className'> {
  options?: RadioOption[];
  orientation?: 'vertical' | 'horizontal';
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

interface RadioItemProps extends Omit<BaseRadio.Root.Props, 'className'> {
  label?: ReactNode;
  sx?: StyleXStyles;
}

// ── RadioItem ──────────────────────────────────────────────────────

export const RadioItem = forwardRef<HTMLButtonElement, RadioItemProps>(
  function RadioItem({ label, sx: overrideSx, ...props }, ref) {
    return (
      <label {...stylex.props(styles.item)}>
        <BaseRadio.Root
          ref={ref}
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
          <BaseRadio.Indicator
            className={(state) =>
              stylex.props(
                styles.indicator,
                state.checked && styles.indicatorChecked,
              ).className
            }
          />
        </BaseRadio.Root>
        {label != null && (
          <span {...stylex.props(styles.label)}>{label}</span>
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
      <BaseRadioGroup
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
      </BaseRadioGroup>
    );
  }
);
