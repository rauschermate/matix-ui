import { useCallback, type Ref } from 'react';

type PossibleRef<T> = Ref<T> | undefined;

function setRef<T>(ref: PossibleRef<T>, value: T) {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref !== null && ref !== undefined) {
    (ref as React.MutableRefObject<T>).current = value;
  }
}

/**
 * Compose multiple refs into a single callback ref.
 * Useful when a component needs to merge a forwarded ref with an internal ref.
 */
export function useComposedRefs<T>(...refs: PossibleRef<T>[]): (node: T) => void {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback(
    (node: T) => {
      for (const ref of refs) {
        setRef(ref, node);
      }
    },
    // refs array is reconstructed each render, but individual refs are stable
    refs,
  );
}
