import { useEffect, useRef } from 'react';

/**
 * Marks a list with `data-live` after its first paint. A line enters with a
 * fade only when the list is live at the first style of the line, so the lines
 * of a list that mounts, or of a panel that opens, stay still.
 */
export function useLiveList<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  // Two frames: React can run an effect before the first paint, after a click.
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => ref.current?.setAttribute('data-live', ''));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return ref;
}
