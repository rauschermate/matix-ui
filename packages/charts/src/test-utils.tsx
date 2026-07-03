import { render as rtlRender, type RenderOptions, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import type { ReactElement } from 'react';

type AxeResults = Awaited<ReturnType<typeof axe>>;

export * from '@testing-library/react';

/** Width every mocked ResizeObserver reports — charts render at this size. */
export const MEASURED_WIDTH = 600;

// jsdom has no ResizeObserver. This mock fires synchronously on observe()
// with a fixed content width so charts mount straight into their measured
// state. Installed at module load — importing test-utils is opting in.
class ImmediateResizeObserver {
  private readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  observe(target: Element): void {
    this.callback(
      [
        {
          target,
          contentRect: { width: MEASURED_WIDTH, height: 0 } as DOMRectReadOnly,
        } as ResizeObserverEntry,
      ],
      this as unknown as ResizeObserver,
    );
  }

  unobserve(): void {}
  disconnect(): void {}
}

globalThis.ResizeObserver = ImmediateResizeObserver as unknown as typeof ResizeObserver;

export async function runAxe(container: Element): Promise<AxeResults> {
  return axe(container);
}

/** render() that also returns a ready userEvent session as `user`. */
export function render(
  ui: ReactElement,
  options?: RenderOptions,
): RenderResult & { user: UserEvent } {
  const user = userEvent.setup();
  return { user, ...rtlRender(ui, options) };
}
