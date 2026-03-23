'use client';

import { forwardRef, type ReactNode } from 'react';
import { Field as BaseField } from '@base-ui-components/react/field';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './field.styles';

// ── Types ──────────────────────────────────────────────────────────

interface FieldProps extends Omit<BaseField.Root.Props, 'className'> {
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
      <BaseField.Root
        ref={ref}
        {...props}
        invalid={!!error}
        className={stylex.props(styles.root, overrideSx).className}
      >
        {label != null && (
          <BaseField.Label
            className={stylex.props(
              styles.label,
              required === true && styles.labelRequired,
            ).className}
          >
            {label}
          </BaseField.Label>
        )}
        {children}
        {description != null && (
          <BaseField.Description
            className={stylex.props(styles.description).className}
          >
            {description}
          </BaseField.Description>
        )}
        {error != null && (
          <BaseField.Error
            className={stylex.props(styles.error).className}
          >
            {error}
          </BaseField.Error>
        )}
      </BaseField.Root>
    );
  }
);
