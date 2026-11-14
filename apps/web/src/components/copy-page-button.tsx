'use client';

import { Check, Copy, X } from 'lucide-react';
import { Button } from '@matix/components/button';
import { COPY_MESSAGES, useCopy } from '@/lib/use-copy';

interface CopyPageButtonProps {
  /** Full markdown document (page content + agent instructions) to copy. */
  text: string;
  /** Button label; the copied state always reads "Copied". */
  label?: string;
}

export function CopyPageButton({ text, label = 'Copy page' }: CopyPageButtonProps) {
  const { status, copy } = useCopy(text);
  const Icon = status === 'copied' ? Check : status === 'failed' ? X : Copy;
  const visibleLabel = status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : label;

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={copy}
        aria-label={status === 'idle' ? `${label} for AI agents` : undefined}
      >
        <Icon size={14} aria-hidden="true" />
        {visibleLabel}
      </Button>
      <span role="status" className="sr-only">
        {COPY_MESSAGES[status]}
      </span>
    </>
  );
}
