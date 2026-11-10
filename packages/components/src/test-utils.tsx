import { render as rtlRender, type RenderOptions, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { vi } from 'vitest';
import type { ReactElement } from 'react';
import * as stylex from '@stylexjs/stylex';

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

// Without a CSS reset in the host app, browsers give headings, paragraphs,
// lists, and buttons their own margin and padding, and size boxes as
// content-box. These are the atomic classes of the declarations that undo that.
const browserDefaults = stylex.create({
  margin: { margin: 0 },
  padding: { padding: 0 },
  borderBox: { boxSizing: 'border-box' },
});

export function atomicClass(style: object): string {
  const found = (stylex.props(style as stylex.StyleXStyles).className ?? '')
    .split(' ')
    .find((c) => /^x[0-9a-z]+$/.test(c));
  if (!found) throw new Error('No atomic class found');
  return found;
}

export const resetClass = {
  margin: atomicClass(browserDefaults.margin),
  padding: atomicClass(browserDefaults.padding),
  borderBox: atomicClass(browserDefaults.borderBox),
};
