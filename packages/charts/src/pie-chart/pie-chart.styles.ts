import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Slice = a stroked arc. The series color comes from strokeSlot(index);
  // the butt cap keeps slice edges radial (no bleed past the wedge), so the
  // static shape matches a filled sector while the stroke can draw in.
  slice: {
    fill: 'none',
    strokeLinecap: 'butt',
  },

  // Ring thickness → stroke width. Data-driven geometry (measured radius),
  // not a themeable property, so it's a dynamic style — same pattern as
  // radial-bar-chart's ringWidth and chart.styles.ts's enterDelay.
  sliceWidth: (thickness: number) => ({
    strokeWidth: Math.max(0, thickness),
  }),
});
