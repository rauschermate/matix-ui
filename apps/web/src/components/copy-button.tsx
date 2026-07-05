'use client';

import { Check, Copy } from 'lucide-react';
import { useCopy } from '@/lib/use-copy';

interface CopyButtonProps {
  text: string;
}

export function CopyButton({ text }: CopyButtonProps) {
  const { copied, copy } = useCopy(text);

  return (
    <button className="copy-btn" onClick={copy} aria-label="Copy code">
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
    </button>
  );
}
