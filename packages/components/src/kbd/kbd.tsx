// No "use client" — this is a server component

import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { HTMLAttributes, ReactNode } from 'react';
import { styles } from './kbd.styles';
import { cx } from '../_utils/cx';

// ── Types ──────────────────────────────────────────────────────────

interface KbdProps extends Omit<HTMLAttributes<HTMLElement>, 'className' | 'style'> {
  children: ReactNode;
  sx?: StyleXStyles;
}

interface KbdGroupProps {
  /** Array of key names to display as a chord (e.g. ['⌘', 'K']) */
  keys: string[];
  /** Separator character between keys. Defaults to '+' */
  separator?: string;
  sx?: StyleXStyles;
}

// ── Kbd ───────────────────────────────────────────────────────────

export function Kbd({ children, sx: overrideSx, ...props }: KbdProps) {
  return (
    <kbd {...props} className={cx(props, styles.root, overrideSx)}>
      {children}
    </kbd>
  );
}

// ── Kbd.Group — renders a chord like ⌘ + K ───────────────────────

function KbdGroup({ keys, separator = '+', sx: overrideSx }: KbdGroupProps) {
  return (
    <span {...stylex.props(styles.group, overrideSx)}>
      {keys.map((key, i) => (
        <span key={i} {...stylex.props(styles.group)}>
          {i > 0 && (
            <span {...stylex.props(styles.separator)} aria-hidden="true">
              {separator}
            </span>
          )}
          <Kbd>{key}</Kbd>
        </span>
      ))}
    </span>
  );
}

Kbd.Group = KbdGroup;
