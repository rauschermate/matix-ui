import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { charts } from '@matix/tokens/charts.stylex';
import { fontSize } from '@matix/tokens/typography.stylex';
import { motion } from '@matix/tokens/motion.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// Enter animations. Charts are content, not chrome — draw-in runs at
// durationLazy (500ms), the ceiling of the motion scale, because the eye
// follows the line; anything faster reads as a flicker.
const drawIn = stylex.keyframes({
  from: { strokeDashoffset: 1 },
  to: { strokeDashoffset: 0 },
});

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

const growY = stylex.keyframes({
  from: { transform: 'scaleY(0)' },
  to: { transform: 'scaleY(1)' },
});

export const styles = stylex.create({
  // ── Layout ─────────────────────────────────────────────────────────
  container: {
    position: 'relative',
    width: '100%',
  },

  svg: {
    display: 'block',
    width: '100%',
  },

  // ── Chart chrome — recessive by design ─────────────────────────────
  axisTick: {
    fill: colors.fgMuted,
    fontSize: fontSize.xs,
    fontVariantNumeric: 'tabular-nums',
    userSelect: 'none',
  },

  axisLine: {
    stroke: colors.border,
    strokeWidth: 1,
  },

  gridLine: {
    stroke: colors.borderSubtle,
    // Hairlines should sit at the edge of perception — the data is the
    // subject, the grid is only a reading aid. Half-pixel stroke renders
    // as a crisp sub-pixel line on retina, a dimmer one at 1x.
    strokeWidth: 0.5,
    strokeOpacity: 0.3,
  },

  // ── Marks ──────────────────────────────────────────────────────────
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

  areaNoStroke: {
    strokeWidth: 0,
  },

  // Gradient fill stops — fade to fully transparent toward the baseline.
  gradientStopTop: {
    stopOpacity: 0.35,
  },

  gradientStopBottom: {
    stopOpacity: 0,
  },

  // Stacked bands are solid; a bgBase stroke draws the 2px surface gap
  // between segments so neighbors never touch.
  areaFillStacked: {
    fillOpacity: 0.9,
    stroke: colors.bgBase,
    strokeWidth: 1,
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

  bar: {
    stroke: 'none',
    // Geometry properties are CSS in SVG2 — data updates glide where
    // supported and snap elsewhere. Never animate anything but geometry.
    transitionProperty: 'x, y, width, height',
    transitionDuration: {
      default: motion.durationModerate,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  barEnter: {
    transformBox: 'fill-box',
    transformOrigin: 'bottom',
    animationName: growY,
    animationDuration: {
      default: motion.durationLazy,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  // Negative bars grow downward from the zero baseline (their top edge).
  barEnterFromTop: {
    transformOrigin: 'top',
  },

  // Stagger for bar groups — dynamic per index, capped by the caller.
  enterDelay: (ms: number) => ({
    animationDelay: {
      default: `${ms}ms`,
      [NO_MOTION]: '0s',
    },
  }),

  // ── Hover layer ────────────────────────────────────────────────────
  crosshair: {
    stroke: colors.borderStrong,
    strokeWidth: 1,
    pointerEvents: 'none',
  },

  crosshairDot: {
    stroke: colors.bgBase,
    strokeWidth: 2,
    pointerEvents: 'none',
  },

  tooltip: {
    position: 'absolute',
    top: 0,
    left: 0,
    pointerEvents: 'none',
    backgroundColor: colors.bgBase,
    borderColor: colors.border,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: radii.md,
    boxShadow: shadows.md,
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2'],
    fontSize: fontSize.xs,
    whiteSpace: 'nowrap',
    transitionProperty: 'transform',
    transitionDuration: {
      default: motion.durationFast,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  // `shift` is -100 when the tooltip flips to the left of the anchor.
  tooltipPosition: (x: number, y: number, shift: number) => ({
    transform: `translate3d(${x}px, ${y}px, 0) translateX(${shift}%)`,
  }),

  tooltipTitle: {
    color: colors.fgMuted,
    marginBlockEnd: spacing['1'],
  },

  tooltipRow: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1.5'],
    color: colors.fgBase,
  },

  tooltipValue: {
    marginInlineStart: 'auto',
    fontVariantNumeric: 'tabular-nums',
  },

  // ── Legend ─────────────────────────────────────────────────────────
  legend: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: spacing['3'],
    rowGap: spacing['1'],
    marginBlockStart: spacing['2'],
    fontSize: fontSize.xs,
    color: colors.fgSubtle,
  },

  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1.5'],
  },

  swatch: {
    width: 10,
    height: 10,
    borderRadius: radii.sm,
    flexShrink: 0,
  },
});

// Categorical slots in fixed order — identity follows the series, never its
// rank. Callers index with `seriesIndex % SERIES_COUNT`.
export const seriesStroke = stylex.create({
  s1: { stroke: charts.series1 },
  s2: { stroke: charts.series2 },
  s3: { stroke: charts.series3 },
  s4: { stroke: charts.series4 },
  s5: { stroke: charts.series5 },
  s6: { stroke: charts.series6 },
  s7: { stroke: charts.series7 },
  s8: { stroke: charts.series8 },
});

export const seriesFill = stylex.create({
  s1: { fill: charts.series1 },
  s2: { fill: charts.series2 },
  s3: { fill: charts.series3 },
  s4: { fill: charts.series4 },
  s5: { fill: charts.series5 },
  s6: { fill: charts.series6 },
  s7: { fill: charts.series7 },
  s8: { fill: charts.series8 },
});

// Solid area fills — the series color nudged a step lighter than its line,
// so the stroke still reads as the edge. Opaque: overlapping series occlude
// rather than blend.
export const seriesAreaSolid = stylex.create({
  s1: { fill: `color-mix(in oklab, ${charts.series1} 80%, ${colors.bgBase})` },
  s2: { fill: `color-mix(in oklab, ${charts.series2} 80%, ${colors.bgBase})` },
  s3: { fill: `color-mix(in oklab, ${charts.series3} 80%, ${colors.bgBase})` },
  s4: { fill: `color-mix(in oklab, ${charts.series4} 80%, ${colors.bgBase})` },
  s5: { fill: `color-mix(in oklab, ${charts.series5} 80%, ${colors.bgBase})` },
  s6: { fill: `color-mix(in oklab, ${charts.series6} 80%, ${colors.bgBase})` },
  s7: { fill: `color-mix(in oklab, ${charts.series7} 80%, ${colors.bgBase})` },
  s8: { fill: `color-mix(in oklab, ${charts.series8} 80%, ${colors.bgBase})` },
});

// Gradient stop colors — the series token drives the <stop>, so theme
// switches cascade into gradients like everywhere else.
export const seriesStop = stylex.create({
  s1: { stopColor: charts.series1 },
  s2: { stopColor: charts.series2 },
  s3: { stopColor: charts.series3 },
  s4: { stopColor: charts.series4 },
  s5: { stopColor: charts.series5 },
  s6: { stopColor: charts.series6 },
  s7: { stopColor: charts.series7 },
  s8: { stopColor: charts.series8 },
});

// For HTML swatches (legend, tooltip) — background, not SVG fill.
export const seriesBg = stylex.create({
  s1: { backgroundColor: charts.series1 },
  s2: { backgroundColor: charts.series2 },
  s3: { backgroundColor: charts.series3 },
  s4: { backgroundColor: charts.series4 },
  s5: { backgroundColor: charts.series5 },
  s6: { backgroundColor: charts.series6 },
  s7: { backgroundColor: charts.series7 },
  s8: { backgroundColor: charts.series8 },
});

const AREA_SOLID_SLOTS = [
  seriesAreaSolid.s1,
  seriesAreaSolid.s2,
  seriesAreaSolid.s3,
  seriesAreaSolid.s4,
  seriesAreaSolid.s5,
  seriesAreaSolid.s6,
  seriesAreaSolid.s7,
  seriesAreaSolid.s8,
];

const STOP_SLOTS = [
  seriesStop.s1,
  seriesStop.s2,
  seriesStop.s3,
  seriesStop.s4,
  seriesStop.s5,
  seriesStop.s6,
  seriesStop.s7,
  seriesStop.s8,
];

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

const BG_SLOTS = [
  seriesBg.s1,
  seriesBg.s2,
  seriesBg.s3,
  seriesBg.s4,
  seriesBg.s5,
  seriesBg.s6,
  seriesBg.s7,
  seriesBg.s8,
];

export const SERIES_COUNT = STROKE_SLOTS.length;

export function strokeSlot(index: number): (typeof STROKE_SLOTS)[number] {
  return STROKE_SLOTS[index % SERIES_COUNT];
}

export function fillSlot(index: number): (typeof FILL_SLOTS)[number] {
  return FILL_SLOTS[index % SERIES_COUNT];
}

export function bgSlot(index: number): (typeof BG_SLOTS)[number] {
  return BG_SLOTS[index % SERIES_COUNT];
}

export function areaSolidSlot(index: number): (typeof AREA_SOLID_SLOTS)[number] {
  return AREA_SOLID_SLOTS[index % SERIES_COUNT];
}

export function stopSlot(index: number): (typeof STOP_SLOTS)[number] {
  return STOP_SLOTS[index % SERIES_COUNT];
}
