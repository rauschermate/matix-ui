'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Observe an element's content width. Charts are width-responsive and
 * height-fixed, so only width changes trigger re-renders.
 *
 * useState is required here: rendered SVG geometry is a pure function of
 * measured width, which only exists client-side after mount.
 */
export function useMeasuredWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.round(entries[0].contentRect.width);
      setWidth((prev) => (prev === next ? prev : next));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}
