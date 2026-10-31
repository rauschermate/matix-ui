/** Pixel rect of the plot area inside the SVG. */
export interface PlotRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface LayoutOptions {
  width: number;
  height: number;
  showXAxis: boolean;
  showYAxis: boolean;
  /** Rendered y tick labels — the left margin is sized to fit them. */
  yTickLabels: readonly string[];
}

const TOP = 8; // breathing room so top ticks/points don't clip
const RIGHT = 8;
const X_AXIS = 26; // tick label line + gap
const Y_GAP = 10; // gap between y labels and plot

// Advance widths in px at the 12px tick-label size — the widest each class
// measures across the sans stacks the library ships with, plus headroom. One
// flat width per character under-measured everything that is not a digit:
// '$30k' renders 29.2px, a flat 6.6px/char called it 26.4, and the gutter
// clipped the leading '$'.
const NARROW = " .,:;'!|iIjl"; // 3.6 max
const THIN = '()[]{}/\\-ftr'; // 5.7 max
const WIDE = '%@mMwW'; // 11.7 max

function charWidth(char: string): number {
  if (char >= '0' && char <= '9') return 8.3;
  if (NARROW.includes(char)) return 4;
  if (THIN.includes(char)) return 5.9;
  if (WIDE.includes(char)) return 12;
  return char >= 'a' && char <= 'z' ? 7.8 : 9.5;
}

/**
 * Estimate a label's rendered width. Measuring real text boxes would force
 * layout before first paint and would not survive server rendering, so this
 * sums a per-character table instead. It rounds up rather than down: a gutter
 * a few pixels too wide is invisible, a clipped label is not.
 */
export function estimateTextWidth(text: string): number {
  let width = 0;
  for (const char of text) width += charWidth(char);
  return width;
}

/**
 * Compute the plot rect. The left margin fits the widest y tick label as the
 * formatter actually wrote it — currency symbols and percent signs are far
 * wider than the digits beside them, so sizing the gutter from a label's
 * character count alone cuts the first glyph off.
 */
export function plotRect(options: LayoutOptions): PlotRect {
  const { width, height, showXAxis, showYAxis, yTickLabels } = options;
  let left = 0;
  if (showYAxis) {
    let labelWidth = charWidth('0');
    for (const label of yTickLabels) labelWidth = Math.max(labelWidth, estimateTextWidth(label));
    left = Math.ceil(labelWidth) + Y_GAP;
  }
  const bottom = showXAxis ? X_AXIS : 4;
  return {
    left,
    top: TOP,
    width: Math.max(0, width - left - RIGHT),
    height: Math.max(0, height - TOP - bottom),
  };
}
