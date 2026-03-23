'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { animationStyles } from '@matix/core/animation/styles';
import { styles } from './textarea.styles';

// ── Types ──────────────────────────────────────────────────────────

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className' | 'style'> {
  /** When true, the textarea grows with content (CSS field-sizing: content) */
  autoResize?: boolean;
  /** Whether the textarea is in an invalid state */
  invalid?: boolean;
  /** StyleX style override — always wins over internal styles */
  sx?: StyleXStyles;
}

// ── Component ──────────────────────────────────────────────────────

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { autoResize = false, invalid = false, sx: overrideSx, ...props },
    ref
  ) {
    return (
      <textarea
        ref={ref}
        {...stylex.props(
          styles.base,
          autoResize && styles.autoResize,
          invalid && styles.invalid,
          animationStyles.transition,
          overrideSx,
        )}
        {...props}
      />
    );
  }
);
