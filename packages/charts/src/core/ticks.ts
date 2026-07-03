/**
 * Nice-tick generation for linear scales.
 *
 * Ported from d3-array (ISC, Copyright 2010-2023 Mike Bostock) — see
 * THIRD_PARTY_LICENSES.md. Ticks land on 1/2/5 × 10^k multiples.
 */

const e10 = Math.sqrt(50);
const e5 = Math.sqrt(10);
const e2 = Math.sqrt(2);

/**
 * Resolve the tick lattice for [start, stop] with a target count.
 * Returns [i1, i2, inc]: ticks are i1..i2 (inclusive) multiplied by inc,
 * or divided by -inc when inc is negative (sub-integer steps stay exact).
 */
function tickSpec(start: number, stop: number, count: number): [number, number, number] {
  const step = (stop - start) / Math.max(0, count);
  const power = Math.floor(Math.log10(step));
  const error = step / 10 ** power;
  let i1: number;
  let i2: number;
  let inc: number;
  if (power < 0) {
    inc = 10 ** -power / (error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1);
    i1 = Math.round(start * inc);
    i2 = Math.round(stop * inc);
    if (i1 / inc < start) ++i1;
    if (i2 / inc > stop) --i2;
    inc = -inc;
  } else {
    inc = 10 ** power * (error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1);
    i1 = Math.round(start / inc);
    i2 = Math.round(stop / inc);
    if (i1 * inc < start) ++i1;
    if (i2 * inc > stop) --i2;
  }
  if (i2 < i1 && 0.5 <= count && count < 2) return tickSpec(start, stop, count * 2);
  return [i1, i2, inc];
}

/** Nice tick values covering [start, stop], ~count of them, ascending. */
export function ticks(start: number, stop: number, count: number): number[] {
  if (!(count > 0)) return [];
  if (start === stop) return [start];
  const reverse = stop < start;
  const [i1, i2, inc] = reverse ? tickSpec(stop, start, count) : tickSpec(start, stop, count);
  if (i2 < i1) return [];
  const n = i2 - i1 + 1;
  const values = new Array<number>(n);
  if (inc < 0) {
    for (let i = 0; i < n; ++i) values[i] = (i1 + i) / -inc;
  } else {
    for (let i = 0; i < n; ++i) values[i] = (i1 + i) * inc;
  }
  if (reverse) values.reverse();
  return values;
}

/** The step between ticks for [start, stop] (negative = inverse divisor). */
export function tickIncrement(start: number, stop: number, count: number): number {
  return tickSpec(start, stop, count)[2];
}

/** Expand [start, stop] outward to tick-aligned bounds. */
export function nice(start: number, stop: number, count: number): [number, number] {
  let prestep: number | undefined;
  for (;;) {
    const step = tickIncrement(start, stop, count);
    if (step === prestep || step === 0 || !Number.isFinite(step)) {
      return [start, stop];
    }
    if (step > 0) {
      start = Math.floor(start / step) * step;
      stop = Math.ceil(stop / step) * step;
    } else {
      // Negative step is an inverse divisor; multiplying by it flips the
      // inequality direction, so ceil/floor swap roles here on purpose.
      start = Math.ceil(start * step) / step;
      stop = Math.floor(stop * step) / step;
    }
    prestep = step;
  }
}
