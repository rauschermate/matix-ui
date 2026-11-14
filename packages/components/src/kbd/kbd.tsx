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

interface KbdGroupProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'className' | 'style' | 'children'
> {
  /** Array of key names to display as a chord (e.g. ['⌘', 'K']) */
  keys: string[];
  /** Separator character between keys. Defaults to '+' */
  separator?: string;
  /** Spoken name of the chord, for example "Command K". Symbol keys read badly without it. */
  label?: string;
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

function KbdGroup({ keys, separator = '+', label, sx: overrideSx, ...props }: KbdGroupProps) {
  return (
    <span {...props} className={cx(props, styles.group, overrideSx)}>
      {label != null && <span {...stylex.props(styles.label)}>{label}</span>}
      {keys.map((key, i) => (
        <span
          key={i}
          aria-hidden={label != null ? true : undefined}
          {...stylex.props(styles.group)}
        >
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
