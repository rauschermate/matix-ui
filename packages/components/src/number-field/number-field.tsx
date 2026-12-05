'use client';

import { forwardRef, type ReactNode } from 'react';
import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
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
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { decrement?: ReactNode; increment?: ReactNode };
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
    icons,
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
          {icons?.decrement ?? <MinusIcon size={14} />}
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
          {icons?.increment ?? <PlusIcon size={14} />}
        </NumberFieldPrimitive.Increment>
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  );
});
