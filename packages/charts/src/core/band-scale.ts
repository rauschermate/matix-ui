export interface BandScale {
  /** Left edge of the band for a category index. */
  (index: number): number;
  /** Width of one band. */
  readonly bandwidth: number;
  /** Distance between band starts. */
  readonly step: number;
  /** Nearest category index for a range (pixel) position, clamped. */
  invert(position: number): number;
  readonly count: number;
  readonly range: readonly [number, number];
}

export interface BandScaleOptions {
  /** Gap between bands as a fraction of the step. Default 0.2. */
  paddingInner?: number;
  /** Space before the first and after the last band, in steps. Default 0.1. */
  paddingOuter?: number;
}

/**
 * A band scale: n ordinal slots → evenly spaced bands with padding.
 * Band math follows d3-scale (ISC, Copyright 2010-2023 Mike Bostock) —
 * see THIRD_PARTY_LICENSES.md.
 */
export function bandScale(
  count: number,
  range: readonly [number, number],
  options: BandScaleOptions = {},
): BandScale {
  const paddingInner = Math.min(1, Math.max(0, options.paddingInner ?? 0.2));
  const paddingOuter = Math.max(0, options.paddingOuter ?? 0.1);
  const [r0, r1] = range;
  const n = Math.max(0, count);
  const step = (r1 - r0) / Math.max(1, n - paddingInner + paddingOuter * 2);
  // Center the bands in the leftover space (align = 0.5).
  const start = r0 + (r1 - r0 - step * (n - paddingInner)) * 0.5;
  const bandwidth = step * (1 - paddingInner);

  const scale = ((index: number) => start + step * index) as BandScale & {
    bandwidth: number;
    step: number;
    count: number;
    range: readonly [number, number];
  };
  scale.invert = (position) => {
    if (n === 0) return 0;
    const i = Math.round((position - start - bandwidth / 2) / step);
    return Math.min(n - 1, Math.max(0, i));
  };
  scale.bandwidth = bandwidth;
  scale.step = step;
  scale.count = n;
  scale.range = [r0, r1] as const;
  return scale;
}
