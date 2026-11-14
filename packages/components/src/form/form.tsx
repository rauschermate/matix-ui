'use client';

import { forwardRef } from 'react';
import { Form as FormPrimitive } from '@base-ui/react/form';
import type { StyleXStyles } from '@stylexjs/stylex';
import { styles } from './form.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface FormProps extends Omit<FormPrimitive.Props, 'className' | 'style'> {
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────
// Base UI Form validates every Field on submit, blocks the submit while a field
// is invalid, and moves focus to the first invalid control.

export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { sx: overrideSx, children, ...props },
  ref,
) {
  return (
    <FormPrimitive ref={ref} {...props} className={cx(props, styles.root, overrideSx)}>
      {children}
    </FormPrimitive>
  );
});
