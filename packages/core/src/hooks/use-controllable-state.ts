import { useState, useCallback, useRef, useEffect, useLayoutEffect } from 'react';

/**
 * Manages controllable state — allows a component to be either
 * controlled (value + onChange from consumer) or uncontrolled (internal state).
 */
export function useControllableState<T>({
  value: controlledValue,
  defaultValue,
  onChange,
}: {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}): [T, (next: T | ((prev: T) => T)) => void] {
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);

  const value = isControlled ? controlledValue : internalValue;
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Not a render-phase write: a render that React discards must not leak its
  // value into the next functional update. The `value` dep stops an urgent
  // render of the old value from undoing an uncontrolled update still queued.
  useLayoutEffect(() => {
    valueRef.current = value;
  }, [value]);

  // Reads the value from a ref so its identity survives value changes, and
  // callers can memoize on it.
  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const nextValue =
        typeof next === 'function' ? (next as (prev: T) => T)(valueRef.current) : next;

      // A controlled parent can reject the change, so only the prop moves the
      // ref in controlled mode.
      if (!isControlled) {
        valueRef.current = nextValue;
        setInternalValue(nextValue);
      }

      onChangeRef.current?.(nextValue);
    },
    [isControlled],
  );

  return [value, setValue];
}
