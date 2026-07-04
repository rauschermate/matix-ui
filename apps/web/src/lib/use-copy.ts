'use client';

import { useState, useCallback } from 'react';

/**
 * Copy `text` to the clipboard and expose a `copied` flag that flips back to
 * false after `resetMs`. Shared by CopyButton and CopyPageButton so the
 * copy/reset behavior lives in one place.
 */
export function useCopy(
  text: string,
  resetMs = 2000,
): { copied: boolean; copy: () => Promise<void> } {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), resetMs);
  }, [text, resetMs]);

  return { copied, copy };
}
