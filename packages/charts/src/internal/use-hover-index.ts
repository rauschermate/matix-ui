'use client';

import { useCallback, useRef, useState } from 'react';

export interface HoverHandlers {
  onPointerMove: (event: React.PointerEvent<SVGElement>) => void;
  onPointerLeave: () => void;
}

/**
 * Track which datum the pointer is nearest to. `snap` maps a plot-relative
 * pixel x to a datum index (bisect on the chart's x positions).
 *
 * useState is required (no Base UI primitive exists for charts), but state
 * changes only when the *snapped index* changes — moving the pointer within
 * one datum's span costs zero re-renders, so pointermove stays cheap at any
 * data density.
 */
export function useHoverIndex(snap: (pixelX: number) => number): [number | null, HoverHandlers] {
  const [index, setIndex] = useState<number | null>(null);
  const snapRef = useRef(snap);
  snapRef.current = snap;

  const onPointerMove = useCallback((event: React.PointerEvent<SVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const next = snapRef.current(event.clientX - rect.left);
    setIndex((prev) => (prev === next ? prev : next));
  }, []);

  const onPointerLeave = useCallback(() => setIndex(null), []);

  return [index, { onPointerMove, onPointerLeave }];
}
