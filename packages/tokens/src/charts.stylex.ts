import * as stylex from '@stylexjs/stylex';
import type { VarGroup } from '@stylexjs/stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC = '@media (forced-colors: active)';

/**
 * Categorical series palette for @matixui/charts.
 *
 * Slot ordering is the color-vision-deficiency safety mechanism, not
 * cosmetic: it maximizes the minimum adjacent-pair CVD ΔE. Assign slots in
 * fixed order (series1 → seriesN), never cycled or reshuffled by rank.
 *
 * Validated against bgBase surfaces (#ffffff light / #09090b dark):
 *   light: worst adjacent CVD ΔE 24.2 (target ≥ 12) ✓
 *   dark:  all slots ≥ 3:1 contrast on surface ✓
 *   light slots 2/3/7 sit below 3:1 — the "relief rule" applies: charts
 *   always pair color with a legend and tooltips, never color alone.
 *
 * Forced-colors mode cannot express 8 distinct series; slots map onto four
 * system colors and identity leans on the legend and tooltips.
 */
export const charts: VarGroup<{
  series1: string;
  series2: string;
  series3: string;
  series4: string;
  series5: string;
  series6: string;
  series7: string;
  series8: string;
}> = stylex.defineVars({
  series1: { default: '#2a78d6', [DARK]: '#3987e5', [HC]: 'CanvasText' },
  series2: { default: '#1baf7a', [DARK]: '#199e70', [HC]: 'LinkText' },
  series3: { default: '#eda100', [DARK]: '#c98500', [HC]: 'Highlight' },
  series4: { default: '#008300', [DARK]: '#008300', [HC]: 'GrayText' },
  series5: { default: '#4a3aa7', [DARK]: '#9085e9', [HC]: 'CanvasText' },
  series6: { default: '#e34948', [DARK]: '#e66767', [HC]: 'LinkText' },
  series7: { default: '#e87ba4', [DARK]: '#d55181', [HC]: 'Highlight' },
  series8: { default: '#eb6834', [DARK]: '#d95926', [HC]: 'GrayText' },
});
