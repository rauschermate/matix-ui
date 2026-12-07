'use client';

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { IconButton } from '../icon-button';
import { styles as hidden } from '../visually-hidden/visually-hidden.styles';
import { styles } from './code-block.styles';

const RESET_MS = 2000;

// Local paths: an import from the shared icon set adds every icon to this entry.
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

interface CodeBlockCopyButtonProps extends Omit<
  ComponentProps<typeof IconButton>,
  'aria-label' | 'children' | 'size'
> {
  /** The text to copy. Without it, the button copies the text of its `CodeBlock.Content`. */
  value?: string;
  /** The accessible name, and the text that a screen reader hears after a copy. */
  labels?: { copy?: string; copied?: string };
  /** Replaces the built-in icons. Pass elements from your icon library, with a size of `1em`. */
  icons?: { copy?: ReactNode; copied?: ReactNode };
}

export function CodeBlockCopyButton({
  value,
  labels,
  icons,
  sx: overrideSx,
  onClick,
  ...props
}: CodeBlockCopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { animate } = useMatixConfig();

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(event: Parameters<NonNullable<typeof onClick>>[0]) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const text =
      value ??
      event.currentTarget
        .closest('[data-code-block]')
        ?.querySelector('[data-code-block-content]')
        ?.textContent?.replace(/\n$/, '');
    if (text == null) return;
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

  const motion = animate !== false && styles.iconTransition;

  return (
    <>
      <IconButton
        {...props}
        size="sm"
        aria-label={labels?.copy ?? 'Copy code'}
        onClick={copy}
        sx={[styles.copyButton, overrideSx]}
      >
        <span {...stylex.props(styles.iconStack)}>
          <span
            {...stylex.props(styles.icon, motion, copied ? styles.iconHidden : styles.iconShown)}
          >
            {icons?.copy ?? <Icon d={COPY_PATH} />}
          </span>
          <span
            {...stylex.props(styles.icon, motion, copied ? styles.iconShown : styles.iconHidden)}
          >
            {icons?.copied ?? <Icon d={CHECK_PATH} />}
          </span>
        </span>
      </IconButton>
      <span role="status" {...stylex.props(hidden.base)}>
        {copied ? (labels?.copied ?? 'Copied') : ''}
      </span>
    </>
  );
}
