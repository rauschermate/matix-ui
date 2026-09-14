'use client';

import { Check, Copy } from 'lucide-react';
import { Button } from '@matix/components/button';
import { useCopy } from '@/lib/use-copy';

interface CopyPageButtonProps {
  /** Full markdown document (page content + agent instructions) to copy. */
  text: string;
  /** Button label; the copied state always reads "Copied". */
  label?: string;
}

export function CopyPageButton({ text, label = 'Copy page' }: CopyPageButtonProps) {
  const { copied, copy } = useCopy(text);

  return (
    <Button variant="outline" size="sm" onClick={copy} aria-label={`${label} for AI agents`}>
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {copied ? 'Copied' : label}
    </Button>
  );
}
