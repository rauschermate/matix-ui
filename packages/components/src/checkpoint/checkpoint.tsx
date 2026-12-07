// No "use client": only a trigger with a tooltip needs the browser. The build
// still ships the entry as a client module, because the folder holds a client file.

import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { Button } from '../button/button';
import { Separator } from '../separator/separator';
import { CheckpointTooltip } from './checkpoint-tooltip';
import { styles } from './checkpoint.styles';
import { cx } from '../_utils/cx';

interface CheckpointRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
}

interface CheckpointPartProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'style'> {
  sx?: StyleXStyles;
  children?: ReactNode;
}

interface CheckpointTriggerProps extends Omit<
  ComponentProps<typeof Button>,
  'variant' | 'size' | 'render' | 'nativeButton'
> {
  /** A short hint in a tooltip, for example the time of the checkpoint. */
  tooltip?: ReactNode;
}

// A group, not a separator: a separator has no focusable content, and the
// line here holds a button. The line itself is decorative.
function CheckpointRoot({ sx: overrideSx, children, ...props }: CheckpointRootProps) {
  return (
    <div
      role="group"
      aria-label="Checkpoint"
      {...props}
      className={cx(props, styles.root, overrideSx)}
    >
      {children}
      <Separator spacing="none" sx={styles.line} />
    </div>
  );
}

function CheckpointIcon({ sx: overrideSx, children, ...props }: CheckpointPartProps) {
  return (
    <span aria-hidden="true" {...props} className={cx(props, styles.icon, overrideSx)}>
      {children ?? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...stylex.props(styles.glyph)}
        >
          <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
      )}
    </span>
  );
}

function CheckpointTrigger({
  tooltip,
  sx: overrideSx,
  children = 'Restore checkpoint',
  ...props
}: CheckpointTriggerProps) {
  const button = (
    <Button {...props} variant="ghost" size="sm" sx={[styles.trigger, overrideSx]}>
      {children}
    </Button>
  );
  return tooltip == null ? (
    button
  ) : (
    <CheckpointTooltip tooltip={tooltip}>{button}</CheckpointTooltip>
  );
}

function CheckpointLabel({ sx: overrideSx, ...props }: CheckpointPartProps) {
  return <span {...props} className={cx(props, styles.label, overrideSx)} />;
}

export const Checkpoint = {
  Root: CheckpointRoot,
  Icon: CheckpointIcon,
  Trigger: CheckpointTrigger,
  Label: CheckpointLabel,
};

export type { CheckpointRootProps, CheckpointTriggerProps };
