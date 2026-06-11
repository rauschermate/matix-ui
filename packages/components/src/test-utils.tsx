import { render as rtlRender, type RenderOptions, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { vi } from 'vitest';
import type { ReactElement } from 'react';

type AxeResults = Awaited<ReturnType<typeof axe>>;

export * from '@testing-library/react';

/**
 * Run axe ignoring Base UI's internal focus guards — bare span[role="button"]
 * sentinels around portals that axe flags for having no accessible name.
 * They're upstream internals we can't label from our wrappers.
 */
export async function runAxe(container: Element): Promise<AxeResults> {
  for (const guard of container.ownerDocument.querySelectorAll('[data-base-ui-focus-guard]')) {
    guard.setAttribute('aria-label', 'Focus guard');
  }
  return axe(container);
}

/** render() that also returns a ready userEvent session as `user`. */
export function render(
  ui: ReactElement,
  options?: RenderOptions,
): RenderResult & { user: UserEvent } {
  const user = userEvent.setup({
    // Keeps interactions working when a test switches to fake timers.
    advanceTimers: (ms) => {
      if (vi.isFakeTimers()) vi.advanceTimersByTime(ms);
    },
    // Base UI popups carry pointer-events: none during enter transitions,
    // which never settle under jsdom — skip the check for determinism.
    pointerEventsCheck: 0,
  });
  return { user, ...rtlRender(ui, options) };
}
