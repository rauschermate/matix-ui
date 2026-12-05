'use client';

import { Check, Copy, X } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Button } from '@matixui/components/button';
import { COPY_MESSAGES, useCopy } from '@/lib/use-copy';

interface CopyPageButtonProps {
  /** Full markdown document (page content + agent instructions) to copy. */
  text: string;
  /** Button label; the copied state always reads "Copied". */
  label?: string;
  size?: ComponentProps<typeof Button>['size'];
}

export function CopyPageButton({ text, label = 'Copy page', size = 'sm' }: CopyPageButtonProps) {
  const { status, copy } = useCopy(text);
  const Icon = status === 'copied' ? Check : status === 'failed' ? X : Copy;
  const visibleLabel = status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : label;

  return (
    <>
      <Button
        variant="outline"
        size={size}
        onClick={copy}
        aria-label={status === 'idle' ? `${label} for AI agents` : undefined}
      >
        <Icon size={size === 'lg' ? 16 : 14} aria-hidden="true" />
        {visibleLabel}
      </Button>
      <span role="status" className="sr-only">
        {COPY_MESSAGES[status]}
      </span>
    </>
  );
}
