'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matixui/core/animation/styles';
import { styles } from './textarea.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'className' | 'style'
> {
  /** When true, the textarea grows with content (CSS field-sizing: content) */
  autoResize?: boolean;
  /** Whether the textarea is in an invalid state */
  invalid?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { autoResize = false, invalid = false, sx: overrideSx, ...props },
  ref,
) {
  return (
    <InputPrimitive
      ref={ref as React.Ref<HTMLInputElement>}
      render={<textarea />}
      {...(invalid ? { 'aria-invalid': true } : {})}
      {...(props as Omit<InputPrimitive.Props, 'className' | 'style'>)}
      style={cx(props, overrideSx).style}
      className={(state) =>
        cx(
          props,
          styles.base,
          autoResize && styles.autoResize,
          (invalid || state.valid === false) && styles.invalid,
          animationStyles.transition,
          overrideSx,
        ).className
      }
    />
  );
});
