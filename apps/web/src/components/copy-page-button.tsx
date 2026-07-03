'use client';

import { useState, useCallback } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@matix/components/button';

interface CopyPageButtonProps {
  /** Full markdown document (page content + agent instructions) to copy. */
  text: string;
}

export function CopyPageButton({ text }: CopyPageButtonProps) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);

  return (
    <Button variant="outline" size="sm" onClick={copy} aria-label="Copy page for AI agents">
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy page'}
    </Button>
  );
}
