import * as stylex from '@stylexjs/stylex';
import { charts } from '@matixui/tokens/charts.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

// Sparkline imports this file and not chart.styles, so a sparkline-only app
// does not bundle the styles of the full charts. Keep it small.

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

const drawIn = stylex.keyframes({
  from: { strokeDashoffset: 1 },
  to: { strokeDashoffset: 0 },
});

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

export const markStyles = stylex.create({
  visuallyHidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },

  line: {
    fill: 'none',
    strokeWidth: 2,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  },

  // Requires pathLength={1} on the path so dash math is resolution-free.
  lineEnter: {
    strokeDasharray: 1,
    animationName: drawIn,
    animationDuration: {
      default: motion.durationLazy,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  areaFill: {
    fillOpacity: 0.15,
    strokeWidth: 0,
  },

  fadeEnter: {
    animationName: fadeIn,
    animationDuration: {
      default: motion.durationSlow,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },
});

// Categorical slots in fixed order — identity follows the series, never its
// rank. Callers index with `seriesIndex % SERIES_COUNT`.
const seriesStroke = stylex.create({
  s1: { stroke: charts.series1 },
  s2: { stroke: charts.series2 },
  s3: { stroke: charts.series3 },
  s4: { stroke: charts.series4 },
  s5: { stroke: charts.series5 },
  s6: { stroke: charts.series6 },
  s7: { stroke: charts.series7 },
  s8: { stroke: charts.series8 },
});

const seriesFill = stylex.create({
  s1: { fill: charts.series1 },
  s2: { fill: charts.series2 },
  s3: { fill: charts.series3 },
  s4: { fill: charts.series4 },
  s5: { fill: charts.series5 },
  s6: { fill: charts.series6 },
  s7: { fill: charts.series7 },
  s8: { fill: charts.series8 },
});

const STROKE_SLOTS = [
  seriesStroke.s1,
  seriesStroke.s2,
  seriesStroke.s3,
  seriesStroke.s4,
  seriesStroke.s5,
  seriesStroke.s6,
  seriesStroke.s7,
  seriesStroke.s8,
];

const FILL_SLOTS = [
  seriesFill.s1,
  seriesFill.s2,
  seriesFill.s3,
  seriesFill.s4,
  seriesFill.s5,
  seriesFill.s6,
  seriesFill.s7,
  seriesFill.s8,
];

export const SERIES_COUNT = STROKE_SLOTS.length;

export function normalizeSlot(index: number): number {
  const integer = Number.isFinite(index) ? Math.trunc(index) : 0;
  return ((integer % SERIES_COUNT) + SERIES_COUNT) % SERIES_COUNT;
}

export function strokeSlot(index: number): (typeof STROKE_SLOTS)[number] {
  return STROKE_SLOTS[normalizeSlot(index)];
}

export function fillSlot(index: number): (typeof FILL_SLOTS)[number] {
  return FILL_SLOTS[normalizeSlot(index)];
}
