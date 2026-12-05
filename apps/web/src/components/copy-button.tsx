'use client';

import { Check, Copy, X } from 'lucide-react';
import type { StyleXStyles } from '@stylexjs/stylex';
import { IconButton } from '@matixui/components/icon-button';
import { COPY_MESSAGES, useCopy } from '@/lib/use-copy';
import { styles } from './copy-button.styles';

interface CopyButtonProps {
  text: string;
  /** Placement override — pass `copyButtonStyles.centered` in short boxes. */
  sx?: StyleXStyles;
}

export function CopyButton({ text, sx }: CopyButtonProps) {
  const { status, copy } = useCopy(text);
  const Icon = status === 'copied' ? Check : status === 'failed' ? X : Copy;

  return (
    <>
      <IconButton
        variant="ghost"
        size="md"
        sx={[styles.root, sx]}
        onClick={copy}
        aria-label="Copy code"
      >
        <Icon size={14} aria-hidden="true" />
      </IconButton>
      <span role="status" className="sr-only">
        {COPY_MESSAGES[status]}
      </span>
    </>
  );
}
