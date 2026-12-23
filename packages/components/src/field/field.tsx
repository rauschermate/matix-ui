'use client';

import { forwardRef, type ReactNode } from 'react';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './field.styles';
import { cx } from '../_utils/cx';
import { hasError } from '../_utils/has-error';

// ── Types ──────────────────────────────────────────────────────────

interface FieldProps extends Omit<FieldPrimitive.Root.Props, 'className'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
  /** StyleX style override for the label */
  labelSx?: StyleXStyles;
  /** StyleX style override for the description */
  descriptionSx?: StyleXStyles;
  /** StyleX style override for the error message */
  errorSx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(
  {
    label,
    description,
    error,
    required,
    invalid,
    sx: overrideSx,
    labelSx,
    descriptionSx,
    errorSx,
    children,
    ...props
  },
  ref,
) {
  return (
    <FieldPrimitive.Root
      ref={ref}
      {...props}
      {...cx(props, styles.root, overrideSx)}
      invalid={invalid || hasError(error)}
    >
      {label != null && (
        <FieldPrimitive.Label
          {...stylex.props(styles.label, required === true && styles.labelRequired, labelSx)}
        >
          {label}
        </FieldPrimitive.Label>
      )}
      {children}
      {description != null && (
        <FieldPrimitive.Description {...stylex.props(styles.description, descriptionSx)}>
          {description}
        </FieldPrimitive.Description>
      )}
      {hasError(error) ? (
        <FieldPrimitive.Error match {...stylex.props(styles.error, errorSx)}>
          {error}
        </FieldPrimitive.Error>
      ) : (
        <FieldPrimitive.Error {...stylex.props(styles.error, errorSx)} />
      )}
    </FieldPrimitive.Root>
  );
});
