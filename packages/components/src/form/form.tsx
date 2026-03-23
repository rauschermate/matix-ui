'use client';

import { forwardRef, type FormHTMLAttributes } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './form.styles';

// ── Types ──────────────────────────────────────────────────────────

interface FormProps extends Omit<FormHTMLAttributes<HTMLFormElement>, 'className' | 'style'> {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────
// Form is a thin wrapper providing a consistent vertical layout for Field components.
// Validation is delegated to native HTML constraint validation or external libraries
// (react-hook-form, zod, etc.). We don't re-implement validation logic.

export const Form = forwardRef<HTMLFormElement, FormProps>(
  function Form({ sx: overrideSx, children, ...props }, ref) {
    return (
      <form
        ref={ref}
        noValidate
        {...stylex.props(styles.root, overrideSx)}
        {...props}
      >
        {children}
      </form>
    );
  }
);
