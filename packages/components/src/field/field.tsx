'use client';

import { forwardRef, type ReactNode } from 'react';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './field.styles';
import { cx } from '../_utils/cx';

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
      className={cx(props, styles.root, overrideSx)}
      invalid={invalid || error != null}
    >
      {label != null && (
        <FieldPrimitive.Label
          className={
            stylex.props(styles.label, required === true && styles.labelRequired, labelSx).className
          }
        >
          {label}
        </FieldPrimitive.Label>
      )}
      {children}
      {description != null && (
        <FieldPrimitive.Description
          className={stylex.props(styles.description, descriptionSx).className}
        >
          {description}
        </FieldPrimitive.Description>
      )}
      {error != null ? (
        <FieldPrimitive.Error match className={stylex.props(styles.error, errorSx).className}>
          {error}
        </FieldPrimitive.Error>
      ) : (
        <FieldPrimitive.Error className={stylex.props(styles.error, errorSx).className} />
      )}
    </FieldPrimitive.Root>
  );
});
