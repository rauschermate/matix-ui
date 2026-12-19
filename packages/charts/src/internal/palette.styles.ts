import * as stylex from '@stylexjs/stylex';
import type { Theme } from '@stylexjs/stylex';
import { charts } from '@matixui/tokens/charts.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';

/**
 * Which color set paints the series slots.
 *
 * - `'categorical'` — the eight distinct `charts.series1…8` hues. Use it when
 *   the series have no order: regions, products, channels.
 * - `'sequential'` — one hue in steps, from the full color to a light tint.
 *   Use it when the series have an order: funnel stages, age bands, years.
 */
export type ChartPalette = 'categorical' | 'sequential';

export interface ChartPaletteProps {
  /** Color set for the series. Default `'categorical'`. */
  palette?: ChartPalette;
}

const SEED = `var(${hooks.chartSequential}, ${colors.primary})`;

// One theme per series count, so the steps always span the full range: two
// series get the two ends, not two neighbors. Values are literal because
// createTheme must be statically analyzable.
const sequential1: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: SEED,
  series2: SEED,
  series3: SEED,
  series4: SEED,
  series5: SEED,
  series6: SEED,
  series7: SEED,
  series8: SEED,
});

const sequential2: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: SEED,
  series2: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series3: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series4: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series5: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series6: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series7: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series8: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
});

const sequential3: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: SEED,
  series2: `color-mix(in oklab, ${SEED} 68%, ${colors.bgBase})`,
  series3: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series4: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series5: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series6: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series7: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series8: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
});

const sequential4: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: SEED,
  series2: `color-mix(in oklab, ${SEED} 78%, ${colors.bgBase})`,
  series3: `color-mix(in oklab, ${SEED} 57%, ${colors.bgBase})`,
  series4: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series5: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series6: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series7: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series8: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
});

const sequential5: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: SEED,
  series2: `color-mix(in oklab, ${SEED} 84%, ${colors.bgBase})`,
  series3: `color-mix(in oklab, ${SEED} 68%, ${colors.bgBase})`,
  series4: `color-mix(in oklab, ${SEED} 51%, ${colors.bgBase})`,
  series5: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series6: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series7: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series8: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
});

const sequential6: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: SEED,
  series2: `color-mix(in oklab, ${SEED} 87%, ${colors.bgBase})`,
  series3: `color-mix(in oklab, ${SEED} 74%, ${colors.bgBase})`,
  series4: `color-mix(in oklab, ${SEED} 61%, ${colors.bgBase})`,
  series5: `color-mix(in oklab, ${SEED} 48%, ${colors.bgBase})`,
  series6: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series7: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series8: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
});

const sequential7: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: SEED,
  series2: `color-mix(in oklab, ${SEED} 89%, ${colors.bgBase})`,
  series3: `color-mix(in oklab, ${SEED} 78%, ${colors.bgBase})`,
  series4: `color-mix(in oklab, ${SEED} 68%, ${colors.bgBase})`,
  series5: `color-mix(in oklab, ${SEED} 57%, ${colors.bgBase})`,
  series6: `color-mix(in oklab, ${SEED} 46%, ${colors.bgBase})`,
  series7: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
  series8: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
});

const sequential8: Theme<typeof charts> = stylex.createTheme(charts, {
  series1: SEED,
  series2: `color-mix(in oklab, ${SEED} 91%, ${colors.bgBase})`,
  series3: `color-mix(in oklab, ${SEED} 81%, ${colors.bgBase})`,
  series4: `color-mix(in oklab, ${SEED} 72%, ${colors.bgBase})`,
  series5: `color-mix(in oklab, ${SEED} 63%, ${colors.bgBase})`,
  series6: `color-mix(in oklab, ${SEED} 54%, ${colors.bgBase})`,
  series7: `color-mix(in oklab, ${SEED} 44%, ${colors.bgBase})`,
  series8: `color-mix(in oklab, ${SEED} 35%, ${colors.bgBase})`,
});

const SEQUENTIAL = [
  sequential1,
  sequential2,
  sequential3,
  sequential4,
  sequential5,
  sequential6,
  sequential7,
  sequential8,
];

/**
 * The theme that repaints the series slots for `palette`, or null for the
 * categorical default. Apply it on the chart root: every slot style, the
 * legend and the tooltip read the `charts.series*` vars below it.
 */
export function paletteTheme(
  palette: ChartPalette | undefined,
  count: number,
): Theme<typeof charts> | null {
  if (palette !== 'sequential') return null;
  const clamped = Math.min(Math.max(Math.trunc(count) || 1, 1), SEQUENTIAL.length);
  return SEQUENTIAL[clamped - 1];
}
