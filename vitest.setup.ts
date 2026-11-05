import '@testing-library/jest-dom/vitest';
import { afterEach, expect, vi } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';

// A test that fails mid-flight with fake timers active would otherwise hang
// every later test that awaits a real timer. Base UI's scroll lock also leaves
// inline styles on <body>/<html> when an open popup is unmounted by cleanup.
afterEach(() => {
  vi.useRealTimers();
  document.body.style.cssText = '';
  document.documentElement.style.cssText = '';
});

// vitest-axe's extend-expect entry targets vitest v0/v1 — register manually.
expect.extend(axeMatchers);

// jsdom doesn't implement getComputedStyle(elt, pseudoElt); axe-core calls it
// with a pseudo-element argument during contrast checks. Drop the second arg.
const realGetComputedStyle = window.getComputedStyle.bind(window);
window.getComputedStyle = ((elt: Element) =>
  realGetComputedStyle(elt)) as typeof window.getComputedStyle;

// jsdom has no canvas; axe-core's color-contrast check probes it and falls
// back when getContext returns null instead of throwing.
HTMLCanvasElement.prototype.getContext = (() =>
  null) as typeof HTMLCanvasElement.prototype.getContext;

// Base UI dispatches a synthetic pointer click through hidden form controls.
// jsdom 25 has MouseEvent but no PointerEvent constructor; the properties used
// by this path are all inherited from MouseEvent.
if (!window.PointerEvent) {
  Object.defineProperty(window, 'PointerEvent', {
    configurable: true,
    value: MouseEvent,
  });
}
