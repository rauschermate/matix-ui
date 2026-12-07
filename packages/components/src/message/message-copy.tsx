'use client';

// The same copy flow as CodeBlock.CopyButton. A module shared by the two moves
// into its own chunk, and that pushes the code-block entry over its 5 KB budget.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { styles as hidden } from '../visually-hidden/visually-hidden.styles';
import { styles } from './message-copy.styles';

const RESET_MS = 2000;

// Local paths: an import from the shared icon set adds every icon to the entry.
const COPY_PATH =
  'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2zM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2';
const CHECK_PATH = 'M20 6 9 17l-5-5';

function Icon({ d }: { d: string }) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export interface CopyIcons {
  copy?: ReactNode;
  copied?: ReactNode;
}

/** Copies a text, then reports `copied` for 2 seconds. */
export function useCopy() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // The clipboard rejects on an insecure origin, and when the user denies permission.
      return;
    }
    clearTimeout(timer.current);
    setCopied(true);
    timer.current = setTimeout(() => setCopied(false), RESET_MS);
  }

  return { copied, copy };
}

/** The copy icon and the check, stacked, so the swap does not move the button content. */
export function CopyIcon({ copied, icons }: { copied: boolean; icons?: CopyIcons }) {
  const { animate } = useMatixConfig();
  const motion = animate !== false && styles.iconTransition;
  return (
    <span {...stylex.props(styles.iconStack)}>
      <span {...stylex.props(styles.icon, motion, copied ? styles.iconHidden : styles.iconShown)}>
        {icons?.copy ?? <Icon d={COPY_PATH} />}
      </span>
      <span {...stylex.props(styles.icon, motion, copied ? styles.iconShown : styles.iconHidden)}>
        {icons?.copied ?? <Icon d={CHECK_PATH} />}
      </span>
    </span>
  );
}

/** A live region that tells a screen reader about the copy. */
export function CopyStatus({ copied, label }: { copied: boolean; label: string }) {
  return (
    <span role="status" {...stylex.props(hidden.base)}>
      {copied ? label : ''}
    </span>
  );
}
