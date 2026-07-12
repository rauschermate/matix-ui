import type { ReactNode } from 'react';

/** Shared non-visual accessibility contract for chart components. */
export interface ChartAccessibilityProps {
  /** Richer screen-reader summary. The chart's concise name remains `label`. */
  description?: string;
  /** IDs of consumer-owned text or a visible data table describing the chart. */
  'aria-describedby'?: string;
  /**
   * Custom visually hidden summary or table. Replaces an automatically
   * generated low-cardinality table. Pass `null` to suppress that table.
   */
  accessibleData?: ReactNode;
}

/** Shared sizing contract for container-responsive chart components. */
export interface ResponsiveChartSizeProps {
  /** Controlled SVG layout width. Enables deterministic server rendering. */
  width?: number;
  /** Server-rendered width hint, replaced by the measured width after mount. */
  initialWidth?: number;
}

export type ChartFormatLocation =
  | 'axis'
  | 'tooltip'
  | 'label'
  | 'legend'
  | 'accessibility';

export interface ChartFormatterContext {
  location: ChartFormatLocation;
  axis?: 'x' | 'y';
  seriesId?: string;
  index?: number;
}

export interface ChartFormatters {
  value?: (value: number, context: ChartFormatterContext) => string;
  x?: (value: number | Date, context: ChartFormatterContext) => string;
  category?: (value: string, context: ChartFormatterContext) => string;
}

export interface ChartFormattingProps {
  /** Shared formatting callbacks for axes, labels, tooltips, and accessible data. */
  formatters?: ChartFormatters;
}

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
