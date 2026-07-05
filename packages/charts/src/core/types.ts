/** A single datum. `y: null` renders as a gap in line/area charts. */
export interface ChartPoint {
  x: number | Date;
  y: number | null;
}

/** One series of a cartesian chart. */
export interface ChartSeries {
  /** Stable identity — colors follow the series, never its position. */
  id: string;
  /** Legend / tooltip label. Falls back to `id`. */
  label?: string;
  data: readonly ChartPoint[];
}

/** Screen-space polyline with `null` gaps, ready for path building. */
export type PathPoint = { x: number; y: number } | null;

/**
 * One categorical datum for part-to-whole charts (pie, radial bar, funnel,
 * treemap). Values are magnitudes — non-positive entries are skipped.
 */
export interface ChartDatum {
  /** Stable identity — colors follow the datum, never its position. */
  id: string;
  /** Legend / tooltip label. Falls back to `id`. */
  label?: string;
  value: number;
}
