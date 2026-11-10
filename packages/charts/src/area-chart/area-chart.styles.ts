import * as stylex from '@stylexjs/stylex';

// Dynamic so that `fillOpacity` can override the static defaults in
// chart.styles: CSS rules beat SVG presentation attributes.
export const styles = stylex.create({
  stopOpacity: (opacity: number) => ({
    stopOpacity: opacity,
  }),
  fillOpacity: (opacity: number) => ({
    fillOpacity: opacity,
  }),
});
