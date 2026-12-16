import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

// A slot with its own font size has a 1lh that is not the text line.
const TEXT_LINE = `calc(${String(fontSize.sm)} * ${String(lineHeight.normal)})`;
const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// A line and a trigger carry the default marker and `data-status`. The parts
// inside read the status through `when.ancestor`, so they need no React
// Context. Nested lines sit in Trace.Content, outside the row of their
// parent, so a parent status never reaches them. StyleX resolves `when`
// only inline in `create`, hence the repetition.
export const rowMarker = stylex.defaultMarker();

// 1 in a list that is live, 0 elsewhere. A custom property, not an ancestor
// selector: each list sets it, so the nearest list decides, and the lines of a
// nested list that opens stay still.
const ENTER = '--mtx-trace-enter';

const ICON_SIZE = spacing['4'];
const CUSTOM_ICON_SIZE = spacing['3'];
const GAP = spacing['1'];
// An icon that stands on the baseline looks high next to lowercase text.
const DROP = `calc(${String(CUSTOM_ICON_SIZE)} / 8)`;

const spin = stylex.keyframes({
  from: { transform: 'rotate(0deg)' },
  to: { transform: 'rotate(360deg)' },
});

export const styles = stylex.create({
  // Trace.Collapsible sets it too, so a collapsible looks the same outside a Trace.Root.
  text: {
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },

  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1.5'],
    minWidth: 0,
    [ENTER]: '0',
  },

  live: {
    [ENTER]: { default: '0', ':is([data-live])': '1' },
  },

  // Icon, title, chevron, then free space. The description spans the last
  // three tracks, so it never widens the title track and the chevron stays
  // next to the title.
  row: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, max-content) auto minmax(0, 1fr)',
    alignItems: 'start',
    columnGap: GAP,
    rowGap: spacing['0.5'],
    minWidth: 0,
    textAlign: 'start',
  },

  // A line that joins a live list rises into place. Under reduced motion it
  // only fades: without a transition, the start transform has no effect.
  enter: {
    transitionProperty: { default: 'opacity, transform', [NO_MOTION]: 'opacity' },
    transitionDuration: motion.durationModerate,
    transitionTimingFunction: motion.easingEnter,
    opacity: { default: null, '@starting-style': `calc(1 - var(${ENTER}, 0))` },
    transform: {
      default: null,
      '@starting-style': `translateY(calc(var(${ENTER}, 0) * ${String(spacing['1'])}))`,
    },
  },

  // The transparent outline is the ring in forced colors. See Button.
  trigger: {
    boxSizing: 'border-box',
    width: '100%',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: radii.sm,
    backgroundColor: 'transparent',
    color: 'inherit',
    font: 'inherit',
    cursor: 'pointer',
    userSelect: 'none',
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
  },

  // A copy of VisuallyHidden: importing it adds a shared chunk to the library bundle.
  statusLabel: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },

  // The box keeps the font of the row, so its line has the baseline of the title.
  icon: {
    gridColumn: 1,
    gridRow: 1,
    display: 'inline-block',
    width: ICON_SIZE,
    height: TEXT_LINE,
    textAlign: 'center',
    flexShrink: 0,
    color: {
      default: colors.fgMuted,
      [stylex.when.ancestor('[data-status="running"]')]: colors.fgBase,
      [stylex.when.ancestor('[data-status="error"]')]: colors.destructive,
    },
  },

  // An icon of `1em` has the size of the circle in the default icon.
  custom: {
    fontSize: CUSTOM_ICON_SIZE,
    lineHeight: 1,
    verticalAlign: `calc(${DROP} * -1)`,
  },

  // The circle has a margin in its view box, so the svg drops by that margin too.
  glyphs: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    overflow: 'visible',
    verticalAlign: `calc(${String(ICON_SIZE)} / -8 - ${DROP})`,
  },

  // A status change cross-fades the glyphs.
  glyph: {
    transitionProperty: 'opacity',
    transitionDuration: { default: motion.durationModerate, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
  },

  glyphNeutral: {
    fill: 'currentColor',
    opacity: { default: 1, [stylex.when.ancestor('[data-status]')]: 0 },
  },

  glyphPending: {
    opacity: { default: 0, [stylex.when.ancestor('[data-status="pending"]')]: 1 },
  },

  // The rotation is the message, so reduced motion slows it instead of
  // stopping it, as Spinner does: a still arc reads as a broken icon.
  glyphRunning: {
    opacity: { default: 0, [stylex.when.ancestor('[data-status="running"]')]: 1 },
    transformOrigin: '12px 12px',
    animationName: { default: null, [stylex.when.ancestor('[data-status="running"]')]: spin },
    animationDuration: { default: '0.75s', [NO_MOTION]: '1.5s' },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },

  glyphDone: {
    opacity: { default: 0, [stylex.when.ancestor('[data-status="done"]')]: 1 },
  },

  glyphError: {
    opacity: { default: 0, [stylex.when.ancestor('[data-status="error"]')]: 1 },
  },

  glyphSkipped: {
    opacity: { default: 0, [stylex.when.ancestor('[data-status="skipped"]')]: 1 },
  },

  title: {
    gridColumn: 2,
    gridRow: 1,
    minWidth: 0,
    overflowWrap: 'anywhere',
    color: {
      default: colors.fgBase,
      [stylex.when.ancestor('[data-status="pending"]')]: colors.fgMuted,
      [stylex.when.ancestor('[data-status="done"]')]: colors.fgSubtle,
      [stylex.when.ancestor('[data-status="error"]')]: colors.destructive,
      [stylex.when.ancestor('[data-status="skipped"]')]: colors.fgMuted,
    },
  },

  description: {
    gridColumn: '2 / -1',
    minWidth: 0,
    overflowWrap: 'anywhere',
    color: colors.fgMuted,
  },

  body: {
    gridColumn: '2 / -1',
    minWidth: 0,
    marginBlockStart: spacing['1'],
  },

  chevron: {
    gridColumn: 3,
    gridRow: 1,
    display: 'inline-flex',
    alignItems: 'center',
    height: TEXT_LINE,
    fontSize: spacing['3.5'],
    color: colors.fgMuted,
    transform: { default: null, [stylex.when.ancestor('[data-panel-open]')]: 'rotate(180deg)' },
    transitionProperty: 'transform',
    transitionDuration: { default: motion.durationNormal, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
  },

  item: {
    minWidth: 0,
  },

  // The guide line sits under the center of the parent icon, and a nested
  // icon lines up with the parent title.
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1.5'],
    marginBlockStart: spacing['1.5'],
    marginInlineStart: `calc(${String(ICON_SIZE)} / 2 - 0.5px)`,
    paddingInlineStart: `calc(${String(ICON_SIZE)} / 2 + ${String(GAP)} - 0.5px)`,
    paddingBlock: spacing['0.5'],
    borderInlineStartWidth: '1px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.border,
  },
});
