'use client';

import { useCallback, useRef, useState } from 'react';

export interface HoverHandlers {
  onPointerMove: (event: React.PointerEvent<SVGElement>) => void;
  onPointerLeave: () => void;
}

/**
 * Track which datum the pointer is nearest to. `snap` maps a plot-relative
 * pixel position to a datum index (bisect on the chart's positions along
 * `axis` — `'x'` for a horizontal category/index scale, `'y'` for a
 * vertical one, as in a horizontal-orientation bar chart).
 *
 * useState is required (no Base UI primitive exists for charts), but state
 * changes only when the *snapped index* changes — moving the pointer within
 * one datum's span costs zero re-renders, so pointermove stays cheap at any
 * data density.
 */
export function useHoverIndex(
  snap: (pixelPosition: number) => number,
  axis: 'x' | 'y' = 'x',
): [number | null, HoverHandlers] {
  const [index, setIndex] = useState<number | null>(null);
  const snapRef = useRef(snap);
  snapRef.current = snap;
  const axisRef = useRef(axis);
  axisRef.current = axis;

  const onPointerMove = useCallback((event: React.PointerEvent<SVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const pixelPosition =
      axisRef.current === 'x' ? event.clientX - rect.left : event.clientY - rect.top;
    const next = snapRef.current(pixelPosition);
    setIndex((prev) => (prev === next ? prev : next));
  }, []);

  const onPointerLeave = useCallback(() => setIndex(null), []);

  return [index, { onPointerMove, onPointerLeave }];
}

/**
 * Mark-level hover for charts whose targets are discrete shapes (pie
 * slices, funnel segments, treemap cells, sankey nodes/links) rather than
 * positions along an axis — each mark reports itself on pointerenter and
 * the chart clears on pointerleave. Same useState justification as
 * useHoverIndex above.
 */
export function useHoverTarget(): [number | null, (index: number | null) => void] {
  const [index, setIndex] = useState<number | null>(null);
  return [index, setIndex];
}
