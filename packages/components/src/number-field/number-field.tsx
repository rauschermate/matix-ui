'use client';

import { forwardRef } from 'react';
import { NumberField as NumberFieldPrimitive } from '@base-ui-components/react/number-field';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { MinusIcon, PlusIcon } from '../_icons/icons';
import { styles } from './number-field.styles';

// ── Types ──────────────────────────────────────────────────────────

interface NumberFieldProps extends Omit<NumberFieldPrimitive.Root.Props, 'className'> {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const NumberField = forwardRef<HTMLDivElement, NumberFieldProps>(
  function NumberField(
    {
      sx: overrideSx,
      // The accessible name belongs on the input, not the Root div.
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...props
    },
    ref
  ) {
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
            className={stylex.props(styles.button).className}
            aria-label="Decrease value"
          >
            <MinusIcon size={14} />
          </NumberFieldPrimitive.Decrement>
          <NumberFieldPrimitive.Input
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            className={stylex.props(styles.input).className}
          />
          <NumberFieldPrimitive.Increment
            className={stylex.props(styles.button).className}
            aria-label="Increase value"
          >
            <PlusIcon size={14} />
          </NumberFieldPrimitive.Increment>
        </NumberFieldPrimitive.Group>
      </NumberFieldPrimitive.Root>
    );
  }
);
