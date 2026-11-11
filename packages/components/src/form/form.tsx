'use client';

import { forwardRef, type FormHTMLAttributes } from 'react';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './form.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface FormProps extends Omit<FormHTMLAttributes<HTMLFormElement>, 'className' | 'style'> {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────
// Form is a thin wrapper providing a consistent vertical layout for Field components.
// Validation is delegated to native HTML constraint validation or external libraries
// (react-hook-form, zod, etc.). We don't re-implement validation logic.

export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { sx: overrideSx, children, ...props },
  ref,
) {
  return (
    <form ref={ref} noValidate {...props} className={cx(props, styles.root, overrideSx)}>
      {children}
    </form>
  );
});
