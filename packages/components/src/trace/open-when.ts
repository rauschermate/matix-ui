import { useState } from 'react';

/**
 * The open state of a panel that opens when `when` becomes true, at mount and
 * on each later change. Base UI reads `defaultOpen` only on mount, so the
 * hook keeps the open state and the value of `when` that it last saw.
 */
export function useOpenWhen(when: boolean, defaultOpen: boolean = when) {
  const [seen, setSeen] = useState({ when, open: defaultOpen });
  let open = seen.open;
  if (seen.when !== when) {
    open ||= when;
    setSeen({ when, open });
  }
  const setOpen = (next: boolean) => setSeen((current) => ({ ...current, open: next }));
  return [open, setOpen] as const;
}
