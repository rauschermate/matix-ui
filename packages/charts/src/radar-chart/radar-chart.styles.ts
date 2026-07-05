import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Series web. `fillOpacity` keeps overlapping webs legible; the stroke
  // carries the series color at full strength. `fill`/`stroke` come from the
  // series color slots merged on top. The bloom-in animation is the shared
  // styles.bloomEnter from chart.styles.ts.
  polygon: {
    fillOpacity: 0.15,
    strokeWidth: 2,
    strokeLinejoin: 'round',
  },
});
