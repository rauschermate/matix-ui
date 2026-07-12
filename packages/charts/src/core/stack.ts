/** Value span of one stacked mark: from `start` to `end` in domain units. */
export type StackSpan = readonly [start: number, end: number];

/**
 * Diverging stack offsets: positives accumulate upward from zero, negatives
 * downward, per index. `values[series][index]`; null/missing count as 0 and
 * produce a zero-height span at the running total.
 */
export function stackSpans(values: readonly (readonly (number | null)[])[]): StackSpan[][] {
  const seriesCount = values.length;
  const length = seriesCount === 0 ? 0 : values[0].length;
  const spans: StackSpan[][] = [];
  for (let s = 0; s < seriesCount; s++) spans.push([]);

  for (let i = 0; i < length; i++) {
    let positive = 0;
    let negative = 0;
    for (let s = 0; s < seriesCount; s++) {
      const raw = values[s][i] ?? 0;
      const v = Number.isFinite(raw) ? raw : 0;
      if (v >= 0) {
        spans[s][i] = [positive, positive + v];
        positive += v;
      } else {
        spans[s][i] = [negative, negative + v];
        negative += v;
      }
    }
  }
  return spans;
}

/**
 * The [min, max] a scale domain must cover so every stacked span fits.
 * Returns [0, 0] for empty input — callers widen zero-span domains.
 */
export function stackExtent(spans: readonly (readonly StackSpan[])[]): [number, number] {
  let min = 0;
  let max = 0;
  for (const series of spans) {
    for (const [start, end] of series) {
      if (start < min) min = start;
      if (end < min) min = end;
      if (start > max) max = start;
      if (end > max) max = end;
    }
  }
  return [min, max];
}
