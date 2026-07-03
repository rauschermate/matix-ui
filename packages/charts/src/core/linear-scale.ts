import { nice, ticks } from './ticks';

export interface LinearScale {
  /** Map a domain value to a range (pixel) position. */
  (value: number): number;
  /** Map a range (pixel) position back to a domain value. */
  invert(position: number): number;
  /** ~count nice tick values inside the domain. */
  ticks(count?: number): number[];
  readonly domain: readonly [number, number];
  readonly range: readonly [number, number];
}

export interface LinearScaleOptions {
  /** Expand the domain outward to tick-aligned bounds. */
  nice?: boolean;
  /** Target tick count used for ticks() and nice-ing. Default 10. */
  tickCount?: number;
}

/**
 * A linear scale: continuous domain → continuous range.
 * A zero-span domain maps every value to the middle of the range.
 */
export function linearScale(
  domain: readonly [number, number],
  range: readonly [number, number],
  options: LinearScaleOptions = {},
): LinearScale {
  const tickCount = options.tickCount ?? 10;
  let [d0, d1] = domain;
  if (options.nice) {
    [d0, d1] = d0 <= d1 ? nice(d0, d1, tickCount) : nice(d1, d0, tickCount).reverse();
  }
  const [r0, r1] = range;
  const span = d1 - d0;
  const k = span === 0 ? 0 : (r1 - r0) / span;

  const scale = ((value: number) =>
    span === 0 ? (r0 + r1) / 2 : r0 + (value - d0) * k) as LinearScale;
  scale.invert = (position) => (k === 0 ? d0 : d0 + (position - r0) / k);
  scale.ticks = (count = tickCount) =>
    d0 <= d1 ? ticks(d0, d1, count) : ticks(d1, d0, count).reverse();
  Object.defineProperty(scale, 'domain', { value: [d0, d1] as const });
  Object.defineProperty(scale, 'range', { value: [r0, r1] as const });
  return scale;
}
