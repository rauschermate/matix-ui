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

export type ChartFormatLocation = 'axis' | 'tooltip' | 'label' | 'legend' | 'accessibility';

export interface ChartFormatterContext {
  location: ChartFormatLocation;
  axis?: 'x' | 'y';
  seriesId?: string;
  index?: number;
}

export interface ChartFormatters {
  value?: (value: number, context: ChartFormatterContext) => string;
  /** Optional formatter for a second quantitative channel, such as change. */
  secondaryValue?: (value: number, context: ChartFormatterContext) => string;
  x?: (value: number | Date, context: ChartFormatterContext) => string;
  /** Formats category names, series names, and string x values. */
  category?: (value: string, context: ChartFormatterContext) => string;
}

export interface ChartFormattingProps {
  /** Shared formatting callbacks for axes, labels, tooltips, and accessible data. */
  formatters?: ChartFormatters;
}

/** Shared paint treatment for categorical chart marks. */
export type ChartFill = 'solid' | 'light' | 'gradient';

/**
 * A cartesian x value. Numbers and Dates sit on a continuous axis. Strings
 * are categories: they sit at equal intervals in the order of first use.
 */
export type ChartX = number | Date | string;

/**
 * A finite datum. X values must be of one kind; numbers and Dates must
 * ascend. `y: null` renders a gap.
 */
export interface ChartPoint {
  x: ChartX;
  y: number | null;
}

/** One series of a cartesian chart. */
export interface ChartSeries {
  /** Stable data identity. */
  id: string;
  /** Legend / tooltip label. Falls back to `id`. */
  label?: string;
  /** Palette slot (0-7). Defaults to input order; set it to preserve color across reordering. */
  colorIndex?: number;
  /**
   * Points sorted by ascending x, or in category order for string x.
   * Stacked series must align by index and x value.
   */
  data: readonly ChartPoint[];
}

/** Screen-space polyline with `null` gaps, ready for path building. */
export type PathPoint = { x: number; y: number } | null;

/**
 * One categorical datum for part-to-whole charts (pie, radial bar, funnel,
 * treemap). Values are magnitudes — non-positive entries are skipped.
 */
export interface ChartDatum {
  /** Stable data identity. */
  id: string;
  /** Legend / tooltip label. Falls back to `id`. */
  label?: string;
  /** Palette slot (0-7). Defaults to input order; set it to preserve color across reordering. */
  colorIndex?: number;
  /** Finite magnitude. Non-positive values are skipped by part-to-whole charts. */
  value: number;
}
