/* oxlint-disable no-new-array -- preallocation in hot paths; sizes are known */
/**
 * Largest-Triangle-Three-Buckets downsampling (Sveinn Steinarsson, 2013).
 *
 * A viewport can only show ~2× its pixel width of points on a line; LTTB
 * picks the visually significant ones. Charts run this automatically before
 * building paths — large-dataset handling is a core feature, not an opt-in.
 */

/**
 * Downsample (xs, ys) to at most `threshold` points, preserving the first
 * and last. Returns the **indices** of kept points so callers can map back
 * to original data (tooltips report real points, never interpolations).
 */
export function lttbIndices(
  xs: ArrayLike<number>,
  ys: ArrayLike<number>,
  threshold: number,
): number[] {
  const n = xs.length;
  if (threshold >= n || threshold < 3) {
    const all = new Array<number>(n);
    for (let i = 0; i < n; i++) all[i] = i;
    return all;
  }

  const kept = new Array<number>(threshold);
  const bucketSize = (n - 2) / (threshold - 2);
  let a = 0; // last kept index
  kept[0] = 0;

  for (let i = 0; i < threshold - 2; i++) {
    const bucketStart = Math.floor((i + 0) * bucketSize) + 1;
    const bucketEnd = Math.min(Math.floor((i + 1) * bucketSize) + 1, n - 1);

    // Average of the *next* bucket (or the final point).
    const nextStart = bucketEnd;
    const nextEnd = Math.min(Math.floor((i + 2) * bucketSize) + 1, n);
    let avgX = 0;
    let avgY = 0;
    const nextCount = nextEnd - nextStart;
    for (let j = nextStart; j < nextEnd; j++) {
      avgX += xs[j];
      avgY += ys[j];
    }
    avgX /= nextCount;
    avgY /= nextCount;

    // Point in the current bucket forming the largest triangle with the
    // previously kept point and the next bucket's average.
    const ax = xs[a];
    const ay = ys[a];
    let maxArea = -1;
    let chosen = bucketStart;
    for (let j = bucketStart; j < bucketEnd; j++) {
      const area = Math.abs((ax - avgX) * (ys[j] - ay) - (ax - xs[j]) * (avgY - ay));
      if (area > maxArea) {
        maxArea = area;
        chosen = j;
      }
    }
    kept[i + 1] = chosen;
    a = chosen;
  }

  kept[threshold - 1] = n - 1;
  return kept;
}
