'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
import { CheckIcon, MinusIcon } from '../_icons/icons';
import { styles } from './checkbox.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface CheckboxProps extends Omit<CheckboxPrimitive.Root.Props, 'className'> {
  /** Label content rendered next to the checkbox */
  label?: ReactNode;
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { checked?: ReactNode; indeterminate?: ReactNode };
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Checkbox = forwardRef<HTMLElement, CheckboxProps>(function Checkbox(
  { label, icons, sx: overrideSx, disabled, ...props },
  ref,
) {
  // The root renders role="checkbox" on a non-labelable element, so the
  // <label> wrapper alone gives it no accessible name — associate explicitly.
  const labelId = useId();
  return (
    <label {...stylex.props(styles.root, disabled && styles.rootDisabled)}>
      <CheckboxPrimitive.Root
        ref={ref}
        aria-labelledby={label != null ? labelId : undefined}
        disabled={disabled}
        {...props}
        style={cx(props, overrideSx).style}
        className={(state) =>
          cx(
            props,
            styles.checkbox,
            state.checked && !state.indeterminate && styles.checkboxChecked,
            state.indeterminate && styles.checkboxIndeterminate,
            styles.checkboxFocusVisible,
            animationStyles.transition,
            overrideSx,
          ).className
        }
      >
        <CheckboxPrimitive.Indicator
          className={() => stylex.props(styles.indicator).className}
          render={(indicatorProps, state) => (
            <span {...indicatorProps}>
              {state.indeterminate
                ? (icons?.indeterminate ?? <MinusIcon size={10} />)
                : (icons?.checked ?? <CheckIcon size={10} />)}
            </span>
          )}
        />
      </CheckboxPrimitive.Root>
      {label != null && (
        <span id={labelId} {...stylex.props(styles.label)}>
          {label}
        </span>
      )}
    </label>
  );
});
