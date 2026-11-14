'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type CopyStatus = 'idle' | 'copied' | 'failed';

/**
 * Copy `text` to the clipboard. `status` returns to `idle` after `resetMs`.
 * Shared by CopyButton and CopyPageButton so the copy/reset behavior lives in one place.
 */
export function useCopy(
  text: string,
  resetMs = 2000,
): { status: CopyStatus; copied: boolean; copy: () => Promise<void> } {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      // The clipboard API rejects on insecure origins and when permission is denied.
      setStatus('failed');
    }
    timer.current = setTimeout(() => setStatus('idle'), resetMs);
  }, [text, resetMs]);

  return { status, copied: status === 'copied', copy };
}

export const COPY_MESSAGES: Record<CopyStatus, string> = {
  idle: '',
  copied: 'Copied to clipboard',
  failed: 'Copy failed',
};
