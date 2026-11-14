'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { Fieldset as FieldsetPrimitive } from '@base-ui/react/fieldset';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './fieldset.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface FieldsetProps extends Omit<FieldsetPrimitive.Root.Props, 'className' | 'render'> {
  /** Name of the group. Screen readers announce it when focus enters the group. */
  legend?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  /** Shows the required indicator on the legend. Also set `required` on the controls. */
  required?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
  /** StyleX style override for the legend */
  legendSx?: StyleXStyles;
  /** StyleX style override for the description */
  descriptionSx?: StyleXStyles;
  /** StyleX style override for the error message */
  errorSx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Fieldset = forwardRef<HTMLFieldSetElement, FieldsetProps>(function Fieldset(
  {
    legend,
    description,
    error,
    required,
    sx: overrideSx,
    legendSx,
    descriptionSx,
    errorSx,
    children,
    ...props
  },
  ref,
) {
  const descriptionId = useId();
  const errorId = useId();
  const describedBy =
    [props['aria-describedby'], description != null && descriptionId, error != null && errorId]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <FieldsetPrimitive.Root
      ref={ref}
      {...props}
      aria-describedby={describedBy}
      className={cx(props, styles.root, overrideSx)}
    >
      {legend != null && (
        <FieldsetPrimitive.Legend
          className={
            stylex.props(styles.legend, required === true && styles.legendRequired, legendSx)
              .className
          }
        >
          {legend}
        </FieldsetPrimitive.Legend>
      )}
      {children}
      {description != null && (
        <p id={descriptionId} {...stylex.props(styles.description, descriptionSx)}>
          {description}
        </p>
      )}
      {error != null && (
        <p id={errorId} {...stylex.props(styles.error, errorSx)}>
          {error}
        </p>
      )}
    </FieldsetPrimitive.Root>
  );
});
