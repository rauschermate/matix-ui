import { render as rtlRender, type RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { vi } from 'vitest';
import type { ReactElement } from 'react';

export * from '@testing-library/react';

/**
 * Run axe ignoring Base UI's internal focus guards — bare span[role="button"]
 * sentinels around portals that axe flags for having no accessible name.
 * They're upstream internals we can't label from our wrappers.
 */
export async function runAxe(container: Element) {
  for (const guard of container.ownerDocument.querySelectorAll('[data-base-ui-focus-guard]')) {
    guard.setAttribute('aria-label', 'Focus guard');
  }
  return axe(container);
}

/** render() that also returns a ready userEvent session as `user`. */
export function render(ui: ReactElement, options?: RenderOptions) {
  const user = userEvent.setup({
    // Keeps interactions working when a test switches to fake timers.
    advanceTimers: (ms) => {
      if (vi.isFakeTimers()) vi.advanceTimersByTime(ms);
    },
  });
  return { user, ...rtlRender(ui, options) };
}
