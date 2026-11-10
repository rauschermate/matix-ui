'use client';

import { forwardRef, type ReactNode } from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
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

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = 'md', prefix, suffix, sx: overrideSx, ...props },
  ref,
) {
  const adorned = prefix != null || suffix != null;
  return (
    <div {...stylex.props(styles.wrapper, adorned && styles.group, adorned && groupSize[size])}>
      {prefix != null && <span {...stylex.props(styles.adornment)}>{prefix}</span>}
      <InputPrimitive
        ref={ref}
        {...props}
        className={(state) =>
          stylex.props(
            styles.base,
            styles[size],
            adorned && styles.groupInput,
            state.valid === false && styles.invalid,
            animationStyles.transition,
            overrideSx,
          ).className
        }
      />
      {suffix != null && <span {...stylex.props(styles.adornment)}>{suffix}</span>}
    </div>
  );
});

const groupSize = {
  sm: styles.groupSm,
  md: styles.groupMd,
  lg: styles.groupLg,
} as const;
