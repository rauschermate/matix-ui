import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { charts } from '@matix/tokens/charts.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';
import { motion } from '@matix/tokens/motion.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// Enter animations. Charts are content, not chrome — entry motion runs at
// durationLazy (500ms), the ceiling of the motion scale, because the eye
// follows the data; anything faster reads as a flicker.
const drawIn = stylex.keyframes({
  from: { strokeDashoffset: 1 },
  to: { strokeDashoffset: 0 },
});

const revealX = stylex.keyframes({
  from: { transform: 'scaleX(0)' },
  to: { transform: 'scaleX(1)' },
});

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

const growY = stylex.keyframes({
  from: { transform: 'scaleY(0)' },
  to: { transform: 'scaleY(1)' },
});

const growX = stylex.keyframes({
  from: { transform: 'scaleX(0)' },
  to: { transform: 'scaleX(1)' },
});

// Radial charts bloom from their center. Never from scale(0) — sub-0.85
// starts read as popping, not settling.
const bloomIn = stylex.keyframes({
  from: { transform: 'scale(0.85)', opacity: 0 },
  to: { transform: 'scale(1)', opacity: 1 },
});

export const styles = stylex.create({
  // ── Layout ─────────────────────────────────────────────────────────
  container: {
    position: 'relative',
    width: '100%',
  },

  // Reserve the SVG's fixed height before client measurement completes.
  // Titles and legends may add to this minimum once the chart renders.
  containerHeight: (height: number) => ({
    minHeight: height,
  }),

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

  svg: {
    display: 'block',
    width: '100%',
  },

  plotFrame: {
    position: 'relative',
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

  // Applied to a plot-sized rect inside a clipPath. Revealing through a clip
  // keeps line width stable and lets an area's fill + top edge move as one.
  cartesianRevealEnter: {
    transformBox: 'fill-box',
    transformOrigin: 'left',
    animationName: revealX,
    animationDuration: {
      default: motion.durationLazy,
      [NO_MOTION]: '0s',
    },
    // Less front-loaded than easingEnter: the reveal remains legible across
    // the full x range instead of drawing most of the chart in its first beat.
    animationTimingFunction: motion.easingDefault,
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

  fadeEnter: {
    animationName: fadeIn,
    animationDuration: {
      default: motion.durationSlow,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  // Bars render as <path> (rounded value ends), whose geometry lives in
  // `d` — the SVG2 x/y/width/height presentation properties never apply,
  // so data updates snap by design.
  bar: {
    stroke: 'none',
  },

  // For light/gradient bar fills — the stroke carries the series color.
  barOutlined: {
    strokeWidth: 1,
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

  // Horizontal orientation: bars grow rightward from the zero baseline.
  barEnterX: {
    transformBox: 'fill-box',
    transformOrigin: 'left',
    animationName: growX,
    animationDuration: {
      default: motion.durationLazy,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },

  // Negative horizontal bars grow leftward from the zero baseline (their
  // right edge).
  barEnterFromRight: {
    transformOrigin: 'right',
  },

  // Applied to the marks <g> of radial charts, which center their geometry
  // in the viewBox — so view-box center and chart center coincide.
  bloomEnter: {
    transformBox: 'view-box',
    transformOrigin: 'center',
    animationName: bloomIn,
    animationDuration: {
      default: motion.durationSlow,
      [NO_MOTION]: '0s',
    },
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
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

  // ── Title ──────────────────────────────────────────────────────────
  // Visible chart title (opt-in via `showLabel`). Sits above the plot,
  // aligned with its left edge.
  title: {
    color: colors.fgBase,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    marginBlockEnd: spacing['2'],
  },

  // ── Legend ─────────────────────────────────────────────────────────
  legend: {
    display: 'flex',
    flexWrap: 'wrap',
    listStyle: 'none',
    padding: 0,
    marginInline: 0,
    marginBlockEnd: 0,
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

  // Forced colors would paint the fill as Canvas and break the legend key.
  // The chart tokens already resolve to system colors there. The edge keeps a
  // Canvas-colored swatch (neutral tone) visible.
  swatch: {
    width: 10,
    height: 10,
    boxSizing: 'border-box',
    borderRadius: radii.sm,
    flexShrink: 0,
    forcedColorAdjust: 'none',
    borderStyle: 'solid',
    borderWidth: { default: 0, '@media (forced-colors: active)': '1px' },
    borderColor: 'CanvasText',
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

export const seriesStrokeLight = stylex.create({
  s1: { stroke: `color-mix(in oklab, ${charts.series1} 80%, ${colors.bgBase})` },
  s2: { stroke: `color-mix(in oklab, ${charts.series2} 80%, ${colors.bgBase})` },
  s3: { stroke: `color-mix(in oklab, ${charts.series3} 80%, ${colors.bgBase})` },
  s4: { stroke: `color-mix(in oklab, ${charts.series4} 80%, ${colors.bgBase})` },
  s5: { stroke: `color-mix(in oklab, ${charts.series5} 80%, ${colors.bgBase})` },
  s6: { stroke: `color-mix(in oklab, ${charts.series6} 80%, ${colors.bgBase})` },
  s7: { stroke: `color-mix(in oklab, ${charts.series7} 80%, ${colors.bgBase})` },
  s8: { stroke: `color-mix(in oklab, ${charts.series8} 80%, ${colors.bgBase})` },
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

// Light fills — the series color nudged a step lighter, fully opaque.
// Areas use it for fill='solid' (line reads as the edge); bars for
// fill='light' (stroke carries the series color).
export const seriesLight = stylex.create({
  s1: { fill: `color-mix(in oklab, ${charts.series1} 80%, ${colors.bgBase})` },
  s2: { fill: `color-mix(in oklab, ${charts.series2} 80%, ${colors.bgBase})` },
  s3: { fill: `color-mix(in oklab, ${charts.series3} 80%, ${colors.bgBase})` },
  s4: { fill: `color-mix(in oklab, ${charts.series4} 80%, ${colors.bgBase})` },
  s5: { fill: `color-mix(in oklab, ${charts.series5} 80%, ${colors.bgBase})` },
  s6: { fill: `color-mix(in oklab, ${charts.series6} 80%, ${colors.bgBase})` },
  s7: { fill: `color-mix(in oklab, ${charts.series7} 80%, ${colors.bgBase})` },
  s8: { fill: `color-mix(in oklab, ${charts.series8} 80%, ${colors.bgBase})` },
});

// Soft fills — mostly background with a series tint. For marks that carry
// fgBase text on top (treemap cells): the 25% mix stays readable in both
// schemes because it leans on bgBase, while the paired stroke keeps identity.
export const seriesSoft = stylex.create({
  s1: { fill: `color-mix(in oklab, ${charts.series1} 25%, ${colors.bgBase})` },
  s2: { fill: `color-mix(in oklab, ${charts.series2} 25%, ${colors.bgBase})` },
  s3: { fill: `color-mix(in oklab, ${charts.series3} 25%, ${colors.bgBase})` },
  s4: { fill: `color-mix(in oklab, ${charts.series4} 25%, ${colors.bgBase})` },
  s5: { fill: `color-mix(in oklab, ${charts.series5} 25%, ${colors.bgBase})` },
  s6: { fill: `color-mix(in oklab, ${charts.series6} 25%, ${colors.bgBase})` },
  s7: { fill: `color-mix(in oklab, ${charts.series7} 25%, ${colors.bgBase})` },
  s8: { fill: `color-mix(in oklab, ${charts.series8} 25%, ${colors.bgBase})` },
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

// Lighter gradient end-stops — one shade lighter, fully opaque (bars).
export const seriesStopLight = stylex.create({
  s1: { stopColor: `color-mix(in oklab, ${charts.series1} 80%, ${colors.bgBase})` },
  s2: { stopColor: `color-mix(in oklab, ${charts.series2} 80%, ${colors.bgBase})` },
  s3: { stopColor: `color-mix(in oklab, ${charts.series3} 80%, ${colors.bgBase})` },
  s4: { stopColor: `color-mix(in oklab, ${charts.series4} 80%, ${colors.bgBase})` },
  s5: { stopColor: `color-mix(in oklab, ${charts.series5} 80%, ${colors.bgBase})` },
  s6: { stopColor: `color-mix(in oklab, ${charts.series6} 80%, ${colors.bgBase})` },
  s7: { stopColor: `color-mix(in oklab, ${charts.series7} 80%, ${colors.bgBase})` },
  s8: { stopColor: `color-mix(in oklab, ${charts.series8} 80%, ${colors.bgBase})` },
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

export const toneBg = stylex.create({
  negative: { backgroundColor: colors.destructive },
  neutral: { backgroundColor: colors.bgMuted },
  positive: { backgroundColor: colors.success },
});

const LIGHT_SLOTS = [
  seriesLight.s1,
  seriesLight.s2,
  seriesLight.s3,
  seriesLight.s4,
  seriesLight.s5,
  seriesLight.s6,
  seriesLight.s7,
  seriesLight.s8,
];

const SOFT_SLOTS = [
  seriesSoft.s1,
  seriesSoft.s2,
  seriesSoft.s3,
  seriesSoft.s4,
  seriesSoft.s5,
  seriesSoft.s6,
  seriesSoft.s7,
  seriesSoft.s8,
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

const STOP_LIGHT_SLOTS = [
  seriesStopLight.s1,
  seriesStopLight.s2,
  seriesStopLight.s3,
  seriesStopLight.s4,
  seriesStopLight.s5,
  seriesStopLight.s6,
  seriesStopLight.s7,
  seriesStopLight.s8,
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

const STROKE_LIGHT_SLOTS = [
  seriesStrokeLight.s1,
  seriesStrokeLight.s2,
  seriesStrokeLight.s3,
  seriesStrokeLight.s4,
  seriesStrokeLight.s5,
  seriesStrokeLight.s6,
  seriesStrokeLight.s7,
  seriesStrokeLight.s8,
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

function normalizeSlot(index: number): number {
  const integer = Number.isFinite(index) ? Math.trunc(index) : 0;
  return ((integer % SERIES_COUNT) + SERIES_COUNT) % SERIES_COUNT;
}

export function resolveColorSlot(item: { colorIndex?: number }, fallbackIndex: number): number {
  return normalizeSlot(item.colorIndex ?? fallbackIndex);
}

export function strokeSlot(index: number): (typeof STROKE_SLOTS)[number] {
  return STROKE_SLOTS[normalizeSlot(index)];
}

export function lightStrokeSlot(index: number): (typeof STROKE_LIGHT_SLOTS)[number] {
  return STROKE_LIGHT_SLOTS[normalizeSlot(index)];
}

export function fillSlot(index: number): (typeof FILL_SLOTS)[number] {
  return FILL_SLOTS[normalizeSlot(index)];
}

export function bgSlot(index: number): (typeof BG_SLOTS)[number] {
  return BG_SLOTS[normalizeSlot(index)];
}

export function lightSlot(index: number): (typeof LIGHT_SLOTS)[number] {
  return LIGHT_SLOTS[normalizeSlot(index)];
}

export function softSlot(index: number): (typeof SOFT_SLOTS)[number] {
  return SOFT_SLOTS[normalizeSlot(index)];
}

export function stopSlot(index: number): (typeof STOP_SLOTS)[number] {
  return STOP_SLOTS[normalizeSlot(index)];
}

export function stopLightSlot(index: number): (typeof STOP_LIGHT_SLOTS)[number] {
  return STOP_LIGHT_SLOTS[normalizeSlot(index)];
}
