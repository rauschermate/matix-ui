'use client';

import { forwardRef } from 'react';
import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { MinusIcon, PlusIcon } from '../_icons/icons';
import { styles } from './number-field.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface NumberFieldLabels {
  /** Default "Decrease value" */
  decrement?: string;
  /** Default "Increase value" */
  increment?: string;
  /** Default "Number field" */
  roleDescription?: string;
}

interface NumberFieldProps extends Omit<NumberFieldPrimitive.Root.Props, 'className'> {
  /** Screen-reader text, for translation */
  labels?: NumberFieldLabels;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const NumberField = forwardRef<HTMLDivElement, NumberFieldProps>(function NumberField(
  {
    sx: overrideSx,
    // The accessible name belongs on the input, not the Root div.
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    labels,
    ...props
  },
  ref,
) {
  return (
    <NumberFieldPrimitive.Root ref={ref} {...props} className={cx(props, styles.root, overrideSx)}>
      <NumberFieldPrimitive.Group
        className={() =>
          stylex.props(styles.group, styles.groupFocusVisible, animationStyles.transition).className
        }
      >
        <NumberFieldPrimitive.Decrement
          className={stylex.props(styles.button).className}
          aria-label={labels?.decrement ?? 'Decrease value'}
        >
          <MinusIcon size={14} />
        </NumberFieldPrimitive.Decrement>
        <NumberFieldPrimitive.Input
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-roledescription={labels?.roleDescription}
          className={stylex.props(styles.input).className}
        />
        <NumberFieldPrimitive.Increment
          className={stylex.props(styles.button).className}
          aria-label={labels?.increment ?? 'Increase value'}
        >
          <PlusIcon size={14} />
        </NumberFieldPrimitive.Increment>
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  );
});
