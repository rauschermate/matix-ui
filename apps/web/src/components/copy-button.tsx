'use client';

import { Check, Copy } from 'lucide-react';
import type { StyleXStyles } from '@stylexjs/stylex';
import { IconButton } from '@matix/components/icon-button';
import { useCopy } from '@/lib/use-copy';
import { styles } from './copy-button.styles';

interface CopyButtonProps {
  text: string;
  /** Placement override — pass `copyButtonStyles.centered` in short boxes. */
  sx?: StyleXStyles;
}

export function CopyButton({ text, sx }: CopyButtonProps) {
  const { copied, copy } = useCopy(text);

  return (
    <IconButton
      variant="ghost"
      size="md"
      sx={[styles.root, sx]}
      onClick={copy}
      aria-label="Copy code"
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
    </IconButton>
  );
}
