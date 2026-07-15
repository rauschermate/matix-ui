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
const CHAR_WIDTH = 6.6; // ~0.55em at 12px — deterministic, no DOM measure

export function estimateTextWidth(text: string): number {
  return text.length * CHAR_WIDTH;
}

/**
 * Compute the plot rect. Label width is estimated from character count —
 * measuring real text boxes would force layout before first paint, and axis
 * labels are tabular digits, so the estimate is tight in practice.
 */
export function plotRect(options: LayoutOptions): PlotRect {
  const { width, height, showXAxis, showYAxis, yTickLabels } = options;
  let left = 0;
  if (showYAxis) {
    let chars = 1;
    for (const label of yTickLabels) chars = Math.max(chars, label.length);
    left = Math.ceil(estimateTextWidth('0'.repeat(chars))) + Y_GAP;
  }
  const bottom = showXAxis ? X_AXIS : 4;
  return {
    left,
    top: TOP,
    width: Math.max(0, width - left - RIGHT),
    height: Math.max(0, height - TOP - bottom),
  };
}
