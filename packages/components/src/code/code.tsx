// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, ReactNode } from 'react';
import { styles } from './code.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

type CodeSize = 'sm' | 'md' | 'lg';

interface CodeProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  children: ReactNode;
  size?: CodeSize;
  sx?: StyleXStyles;
}

interface PreProps extends Omit<HTMLAttributes<HTMLPreElement>, 'className' | 'style'> {
  children: ReactNode;
  size?: CodeSize;
  sx?: StyleXStyles;
}

const inlineSizeStyles = {
  sm: styles.inlineSm,
  md: styles.inlineMd,
  lg: styles.inlineLg,
} as const;

const blockSizeStyles = {
  sm: styles.blockSm,
  md: styles.blockMd,
  lg: styles.blockLg,
} as const;

// ── Code (inline) ─────────────────────────────────────────────────

export function Code({ children, size = 'md', sx: overrideSx, ...props }: CodeProps) {
  return (
    <code
      dir="ltr"
      {...props}
      className={cx(props, styles.inline, inlineSizeStyles[size], overrideSx)}
    >
      {children}
    </code>
  );
}

// ── Code.Block ────────────────────────────────────────────────────
// For multi-line code blocks. Wraps in <pre> automatically.

function CodeBlock({ children, size = 'md', sx: overrideSx, ...props }: PreProps) {
  return (
    <pre dir="ltr" {...props} className={cx(props, styles.pre, overrideSx)}>
      <code {...stylex.props(styles.block, blockSizeStyles[size])}>{children}</code>
    </pre>
  );
}

Code.Block = CodeBlock;
