'use client';

import { forwardRef, type ReactNode } from 'react';
import { Input as InputPrimitive } from '@base-ui-components/react/input';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './input.styles';

// ── Types ──────────────────────────────────────────────────────────

type InputSize = 'sm' | 'md' | 'lg';

interface InputProps extends Omit<InputPrimitive.Props, 'className' | 'size' | 'prefix'> {
  size?: InputSize;
  /** Element rendered before the input (e.g. an icon) */
  prefix?: ReactNode;
  /** Element rendered after the input (e.g. a clear button) */
  suffix?: ReactNode;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { size = 'md', prefix, suffix, sx: overrideSx, ...props },
    ref
  ) {
    return (
      <div {...stylex.props(styles.wrapper)}>
        {prefix != null && (
          <span {...stylex.props(styles.adornment, styles.prefixAdornment)}>
            {prefix}
          </span>
        )}
        <InputPrimitive
          ref={ref}
          {...props}
          className={(state) =>
            stylex.props(
              styles.base,
              styles[size],
              prefix != null && styles.withPrefix,
              suffix != null && styles.withSuffix,
              state.valid === false && styles.invalid,
              animationStyles.transition,
              overrideSx,
            ).className
          }
        />
        {suffix != null && (
          <span {...stylex.props(styles.adornment, styles.suffixAdornment)}>
            {suffix}
          </span>
        )}
      </div>
    );
  }
);
