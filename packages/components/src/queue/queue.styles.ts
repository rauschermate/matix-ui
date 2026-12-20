import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';
import { motion } from '@matixui/tokens/motion.stylex';

// List sets this inline: it holds a value from a prop that CSS cannot know.
export const MAX_HEIGHT = '--mtx-queue-max-height';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
const NO_HOVER = '@media (hover: none)';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['3'],
    minWidth: 0,
  },

  sectionTrigger: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2'],
    paddingBlock: spacing['1'],
    fontWeight: fontWeight.medium,
  },

  sectionTitle: {
    minWidth: 0,
    overflowWrap: 'anywhere',
  },

  count: {
    fontVariantNumeric: 'tabular-nums',
  },

  chevron: {
    height: 'auto',
  },

  scroll: {
    height: 'auto',
    marginBlockStart: spacing['1'],
  },

  viewport: {
    maxBlockSize: `var(${MAX_HEIGHT}, 320px)`,
  },

  list: {
    display: 'flex',
    flexDirection: 'column',
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },

  // Icon, text, then the actions. The description sits under the text.
  item: {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    alignItems: 'start',
    columnGap: spacing['2'],
    rowGap: spacing['0.5'],
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2'],
    borderRadius: radii.md,
    backgroundColor: { default: 'transparent', ':hover': colors.bgSubtle },
  },

  content: {
    gridColumn: '2',
    gridRow: '1',
    minWidth: 0,
    overflowWrap: 'anywhere',
    color: {
      default: colors.fgBase,
      [stylex.when.ancestor('[data-status="done"]')]: colors.fgMuted,
      [stylex.when.ancestor('[data-status="skipped"]')]: colors.fgMuted,
    },
    textDecorationLine: {
      default: 'none',
      [stylex.when.ancestor('[data-status="done"]')]: 'line-through',
    },
  },

  description: {
    gridColumn: '2',
    minWidth: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.xs,
    color: colors.fgMuted,
  },

  // Hidden actions stay in the tab order, and focus shows them. A touch
  // screen has no hover, so there they always show. Center the larger
  // button targets on the first line, even when a description follows.
  actions: {
    gridColumn: '3',
    gridRow: '1 / span 2',
    display: 'flex',
    alignItems: 'center',
    gap: spacing['0.5'],
    height: '1lh',
    opacity: {
      default: 0,
      [stylex.when.ancestor(':hover')]: 1,
      [stylex.when.ancestor(':focus-within')]: 1,
      [NO_HOVER]: 1,
    },
    transitionProperty: 'opacity',
    transitionDuration: { default: motion.durationFast, [NO_MOTION]: '0s' },
    transitionTimingFunction: motion.easingDefault,
  },
});
