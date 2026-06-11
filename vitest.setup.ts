import '@testing-library/jest-dom/vitest';
import { afterEach, expect, vi } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';

// A test that fails mid-flight with fake timers active would otherwise hang
// every later test that awaits a real timer.
afterEach(() => {
  vi.useRealTimers();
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
