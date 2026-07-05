import * as stylex from '@stylexjs/stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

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

  // This slice's window within the one continuous sweep. Overrides the
  // delay/duration/timing of the shared `lineEnter` draw-in (which still
  // supplies the keyframe, dash array, and fill mode). The ease lives in how
  // the windows are sized (see easeEnterTime), so each slice fills linearly
  // and the inter-slice speed only ever decreases — one smooth decelerating
  // motion. Reduced motion collapses both timings to 0s (snaps in drawn).
  sweep: (delayMs: number, durationMs: number) => ({
    animationDelay: {
      default: `${delayMs}ms`,
      [NO_MOTION]: '0s',
    },
    animationDuration: {
      default: `${durationMs}ms`,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: 'linear',
  }),
});
