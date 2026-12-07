import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { zIndex } from '@matixui/tokens/z-index.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const MOTION_OK = '@media (prefers-reduced-motion: no-preference)';

// Chat.Root sets `data-scrolled-up` from the scroll position, and Chat.Content
// is `:empty` without items. The scroll button and the empty state read both
// through CSS, so neither needs React state. StyleX resolves `when` only
// inline in `create`, hence the repetition.
export const marker = stylex.defaultMarker();

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
    minWidth: 0,
  },

  viewport: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minHeight: 0,
    overflowX: 'hidden',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    scrollbarWidth: 'thin',
    scrollbarColor: `${String(colors.borderStrong)} transparent`,
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${String(colors.borderFocus)}`,
    },
    outlineOffset: '-2px',
  },

  // `scrollTo()` with no behavior reads this, so the scroll button glides and
  // reduced motion jumps. The follow passes `instant`, so a stream never glides.
  smooth: {
    scrollBehavior: { default: null, [MOTION_OK]: 'smooth' },
  },

  // Grows with the content and fills the viewport when the thread is short,
  // so the empty state can center. Its size is what the root observes.
  track: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 0,
  },

  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['6'],
    flexShrink: 0,
    minWidth: 0,
    paddingBlock: { default: spacing['4'], ':empty': 0 },
    paddingInline: spacing['4'],
  },

  item: {
    minWidth: 0,
  },

  emptyState: {
    display: { default: 'flex', [stylex.when.anySibling(':not(:empty)')]: 'none' },
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
    gap: spacing['1'],
    minWidth: 0,
    padding: spacing['6'],
    textAlign: 'center',
  },

  emptyIcon: {
    display: 'inline-flex',
    marginBlockEnd: spacing['2'],
    fontSize: spacing['8'],
    color: colors.fgMuted,
  },

  emptyTitle: {
    minWidth: 0,
    maxWidth: '100%',
    overflowWrap: 'anywhere',
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.snug,
    color: colors.fgBase,
  },

  emptyDescription: {
    minWidth: 0,
    maxWidth: '40ch',
    overflowWrap: 'anywhere',
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  // The space above the content is larger than the gap of the text, so the
  // content reads as its own group.
  emptyContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minWidth: 0,
    maxWidth: '100%',
    marginBlockStart: spacing['3'],
  },

  // The wrapper spans the root, so the button centers with no transform and
  // keeps its own transform for the theme press effect.
  scrollButton: {
    position: 'absolute',
    insetInline: 0,
    insetBlockEnd: spacing['4'],
    zIndex: zIndex.raised,
    display: 'flex',
    justifyContent: 'center',
    pointerEvents: 'none',
    opacity: { default: 0, [stylex.when.ancestor('[data-scrolled-up]')]: 1 },
    visibility: { default: 'hidden', [stylex.when.ancestor('[data-scrolled-up]')]: 'visible' },
    transform: {
      default: 'translateY(25%) scale(0.95)',
      [stylex.when.ancestor('[data-scrolled-up]')]: 'none',
      [NO_MOTION]: 'none',
    },
  },

  // Enter is slower than exit. The exit keeps `visibility` visible until the
  // fade ends, then takes the button out of the tab order.
  scrollButtonMotion: {
    transitionProperty: 'opacity, transform, visibility',
    transitionDuration: {
      default: motion.durationFast,
      [stylex.when.ancestor('[data-scrolled-up]')]: motion.durationNormal,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: {
      default: motion.easingExit,
      [stylex.when.ancestor('[data-scrolled-up]')]: motion.easingEnter,
    },
  },

  // A floating button needs its own fill, or the text under it shows through.
  button: {
    pointerEvents: 'auto',
    backgroundColor: {
      default: colors.bgBase,
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
  },
});
