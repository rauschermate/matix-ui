'use client';

import { useEffect, useRef, useState } from 'react';

export interface MeasuredWidthOptions {
  /** Controlled layout width. When set, ResizeObserver is not installed. */
  width?: number;
  /** Server-rendered width hint that is replaced by the measured client width. */
  initialWidth?: number;
}

function normalizeWidth(width: number | undefined): number {
  return width != null && Number.isFinite(width) && width > 0 ? Math.round(width) : 0;
}

/**
 * Observe an element's content width. Charts are width-responsive and
 * height-fixed, so only width changes trigger re-renders.
 *
 * A controlled width renders deterministically without an observer. An
 * initial width renders on the server, then hands off to client measurement.
 */
export function useMeasuredWidth<T extends HTMLElement>(
  options: MeasuredWidthOptions = {},
): [React.RefObject<T | null>, number] {
  const controlledWidth = normalizeWidth(options.width);
  const ref = useRef<T>(null);
  const [measuredWidth, setMeasuredWidth] = useState(() => normalizeWidth(options.initialWidth));

  useEffect(() => {
    if (controlledWidth > 0) return;
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.round(entries[0].contentRect.width);
      setMeasuredWidth((prev) => (prev === next ? prev : next));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [controlledWidth]);

  return [ref, controlledWidth || measuredWidth];
}
