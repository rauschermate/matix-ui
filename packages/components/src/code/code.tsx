// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, ReactNode } from 'react';
import { styles } from './code.styles';

// ── Types ──────────────────────────────────────────────────────────

interface CodeProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  children: ReactNode;
  sx?: StyleXStyles;
}

interface PreProps extends Omit<HTMLAttributes<HTMLPreElement>, 'className' | 'style'> {
  children: ReactNode;
  sx?: StyleXStyles;
}

// ── Code (inline) ─────────────────────────────────────────────────

export function Code({ children, sx: overrideSx, ...props }: CodeProps) {
  return (
    <code
      {...stylex.props(styles.inline, overrideSx)}
      {...props}
    >
      {children}
    </code>
  );
}

// ── Code.Block ────────────────────────────────────────────────────
// For multi-line code blocks. Wraps in <pre> automatically.

function CodeBlock({ children, sx: overrideSx, ...props }: PreProps) {
  return (
    <pre
      {...stylex.props(styles.pre, overrideSx)}
      {...props}
    >
      <code {...stylex.props(styles.block)}>
        {children}
      </code>
    </pre>
  );
}

Code.Block = CodeBlock;
