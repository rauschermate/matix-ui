'use client';

import { forwardRef, type ReactNode } from 'react';
import { Field as FieldPrimitive } from '@base-ui-components/react/field';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './field.styles';

// ── Types ──────────────────────────────────────────────────────────

interface FieldProps extends Omit<FieldPrimitive.Root.Props, 'className'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Field = forwardRef<HTMLDivElement, FieldProps>(
  function Field(
    { label, description, error, required, sx: overrideSx, children, ...props },
    ref
  ) {
    return (
      <FieldPrimitive.Root
        ref={ref}
        {...props}
        invalid={!!error}
        className={stylex.props(styles.root, overrideSx).className}
      >
        {label != null && (
          <FieldPrimitive.Label
            className={stylex.props(
              styles.label,
              required === true && styles.labelRequired,
            ).className}
          >
            {label}
          </FieldPrimitive.Label>
        )}
        {children}
        {description != null && (
          <FieldPrimitive.Description
            className={stylex.props(styles.description).className}
          >
            {description}
          </FieldPrimitive.Description>
        )}
        {error != null && (
          <FieldPrimitive.Error
            match
            className={stylex.props(styles.error).className}
          >
            {error}
          </FieldPrimitive.Error>
        )}
      </FieldPrimitive.Root>
    );
  }
);
