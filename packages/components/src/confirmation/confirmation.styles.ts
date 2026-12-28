import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

// The icon has its own font size for 1em glyphs, so its 1lh is not the text line.
const TEXT_LINE = `calc(${String(fontSize.sm)} * ${String(lineHeight.normal)})`;
const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

// The root carries the default marker and `data-state`. Each part shows
// itself only in its own state, so the parts need no React Context. StyleX
// resolves `when` only inline in `create`, hence the repetition.
export const rootMarker = stylex.defaultMarker();

const rise = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(4px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});

const fade = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

export const styles = stylex.create({
  // A fieldset, so the legend names the group. The same surface tokens as Card,
  // and the size of AlertBanner.
  root: {
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    minWidth: 0,
    margin: 0,
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    backdropFilter: {
      default: surface.blur,
      [stylex.when.ancestor('[data-surface]')]: 'none',
    },
    WebkitBackdropFilter: {
      default: surface.blur,
      [stylex.when.ancestor('[data-surface]')]: 'none',
    },
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: {
      default: surface.shadow,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
    overflowWrap: 'anywhere',
  },

  // A floated legend is not drawn on the border, so it lays out as a
  // flex item. The float itself has no effect in a flex container.
  title: {
    float: 'left',
    padding: 0,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.snug,
    color: colors.fgBase,
  },

  // A live region stays in the tree in every state, so a screen reader hears
  // the text that appears in it. Only its content hides, and an empty region
  // has no height, so the parts space themselves with margins, not a gap.
  status: {
    minWidth: 0,
  },

  request: {
    display: {
      default: 'none',
      [stylex.when.ancestor('[data-state="approval-requested"]')]: 'block',
    },
    marginBlockStart: spacing['1'],
    color: colors.fgSubtle,
  },

  result: {
    alignItems: 'start',
    gap: spacing['2'],
    marginBlockStart: spacing['1'],
    color: colors.fgSubtle,
  },
  animated: {
    animationName: { default: rise, [NO_MOTION]: fade },
    animationDuration: motion.durationModerate,
    animationTimingFunction: motion.easingEnter,
    animationFillMode: 'both',
  },
  accepted: {
    display: {
      default: 'none',
      [stylex.when.ancestor('[data-state="approved"]')]: 'flex',
    },
  },
  rejected: {
    display: {
      default: 'none',
      [stylex.when.ancestor('[data-state="denied"]')]: 'flex',
    },
  },

  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    height: TEXT_LINE,
    fontSize: spacing['4'],
  },
  iconAccepted: { color: colors.success },
  iconRejected: { color: colors.fgMuted },

  actions: {
    display: {
      default: 'none',
      [stylex.when.ancestor('[data-state="approval-requested"]')]: 'flex',
    },
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing['2'],
    marginBlockStart: spacing['3'],
  },
});
