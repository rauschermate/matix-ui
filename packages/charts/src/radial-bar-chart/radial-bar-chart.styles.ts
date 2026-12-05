import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

export const styles = stylex.create({
  // Full-sweep backdrop arc behind every value ring — recessive by design,
  // like chart.styles.ts's gridLine.
  track: {
    fill: 'none',
    stroke: colors.borderSubtle,
    strokeOpacity: 0.35,
    strokeLinecap: 'round',
  },

  // Value arc. Series color comes from strokeSlot(index) in chart.styles.
  value: {
    fill: 'none',
    strokeLinecap: 'round',
  },

  // Ring thickness is computed from measured width and data.length — data-
  // driven geometry, not a themeable visual property, so it's a dynamic
  // style (same pattern as chart.styles.ts's enterDelay).
  ringWidth: (thickness: number) => ({
    strokeWidth: thickness,
  }),
});
