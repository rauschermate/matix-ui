import { StrictMode, createElement, useLayoutEffect } from 'react';
import { render, renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useControllableState } from './use-controllable-state';

describe('useControllableState', () => {
  it('starts from defaultValue when uncontrolled', () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 'a' }));
    expect(result.current[0]).toBe('a');
  });

  it('updates internal state when uncontrolled', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 'a', onChange }));
    act(() => result.current[1]('b'));
    expect(result.current[0]).toBe('b');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('supports functional updates', () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 1 }));
    act(() => result.current[1]((prev) => prev + 1));
    expect(result.current[0]).toBe(2);
  });

  it('defers to the controlled value', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }) => useControllableState({ value, defaultValue: 'a', onChange }),
      { initialProps: { value: 'x' } },
    );
    expect(result.current[0]).toBe('x');
    act(() => result.current[1]('y'));
    // Controlled: internal state must not change, only onChange fires.
    expect(result.current[0]).toBe('x');
    expect(onChange).toHaveBeenCalledWith('y');
    rerender({ value: 'y' });
    expect(result.current[0]).toBe('y');
  });

  it('keeps setValue stable across value changes', () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 1 }));
    const first = result.current[1];
    act(() => result.current[1](2));
    act(() => result.current[1]((prev) => prev + 1));
    expect(result.current[0]).toBe(3);
    expect(result.current[1]).toBe(first);
  });

  it('keeps setValue stable when the controlled value changes', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useControllableState({ value, defaultValue: 0 }),
      { initialProps: { value: 1 } },
    );
    const first = result.current[1];
    rerender({ value: 2 });
    expect(result.current[1]).toBe(first);
  });

  it('chains functional updates in one batch when uncontrolled', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));
    act(() => {
      result.current[1]((prev) => prev + 1);
      result.current[1]((prev) => prev + 1);
    });
    expect(result.current[0]).toBe(3);
    expect(onChange.mock.calls).toEqual([[2], [3]]);
  });

  it('chains functional updates under StrictMode', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }), {
      wrapper: StrictMode,
    });
    act(() => {
      result.current[1]((prev) => prev + 1);
      result.current[1]((prev) => prev + 1);
    });
    expect(result.current[0]).toBe(3);
    expect(onChange.mock.calls).toEqual([[2], [3]]);
  });

  it('reads the real controlled value after the parent rejects a change', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }) => useControllableState({ value, defaultValue: 0, onChange }),
      { initialProps: { value: 1 } },
    );
    act(() => result.current[1]((prev) => prev + 1));
    act(() => result.current[1]((prev) => prev + 1));
    expect(onChange.mock.calls).toEqual([[2], [2]]);

    rerender({ value: 1 });
    act(() => result.current[1]((prev) => prev + 1));
    expect(onChange).toHaveBeenLastCalledWith(2);

    rerender({ value: 5 });
    act(() => result.current[1]((prev) => prev + 1));
    expect(onChange).toHaveBeenLastCalledWith(6);
    expect(result.current[0]).toBe(5);
  });

  it('follows a switch between controlled and uncontrolled', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }: { value?: string }) =>
        useControllableState({ value, defaultValue: 'a', onChange }),
      { initialProps: {} },
    );
    act(() => result.current[1]('b'));
    expect(result.current[0]).toBe('b');

    rerender({ value: 'x' });
    expect(result.current[0]).toBe('x');
    act(() => result.current[1]((prev) => `${prev}!`));
    expect(onChange).toHaveBeenLastCalledWith('x!');
    expect(result.current[0]).toBe('x');

    rerender({});
    expect(result.current[0]).toBe('b');
    act(() => result.current[1]((prev) => `${prev}!`));
    expect(onChange).toHaveBeenLastCalledWith('b!');
    expect(result.current[0]).toBe('b!');
  });

  it('gives a child layout effect the new controlled value', () => {
    const onChange = vi.fn();
    function Child({ value, setValue }: { value: number; setValue: SetValue }) {
      useLayoutEffect(() => {
        if (value === 2) setValue((prev) => prev + 10);
      }, [value, setValue]);
      return null;
    }
    function Parent({ value }: { value: number }) {
      const [current, setValue] = useControllableState({ value, defaultValue: 0, onChange });
      return createElement(Child, { value: current, setValue });
    }
    const { rerender } = render(createElement(Parent, { value: 1 }));
    rerender(createElement(Parent, { value: 2 }));
    expect(onChange).toHaveBeenCalledWith(12);
  });
});

type SetValue = (next: number | ((prev: number) => number)) => void;
