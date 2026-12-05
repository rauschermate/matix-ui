import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { motion } from '@matixui/tokens/motion.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';

const NO_MOTION = '@media (prefers-reduced-motion: reduce)';

export const styles = stylex.create({
  // Soft series fill comes from softSlot; the stroke keeps cell identity
  // and doubles as the 1px separation against neighbouring cells.
  cell: {
    strokeWidth: 1,
    filter: {
      default: 'none',
      ':hover': 'brightness(0.94)',
    },
    transitionProperty: 'filter',
    transitionDuration: {
      default: motion.durationFast,
      [NO_MOTION]: '0s',
    },
    transitionTimingFunction: motion.easingDefault,
  },

  cellLabel: {
    fill: colors.fgBase,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    userSelect: 'none',
  },

  // fgMuted drops below 4.5:1 on the soft series tints.
  cellValue: {
    fill: colors.fgSubtle,
    fontSize: fontSize.xs,
    fontVariantNumeric: 'tabular-nums',
    userSelect: 'none',
  },

  // Strong fills use one quiet light-on-color treatment. A soft shadow keeps
  // small labels legible without giving the glyphs an outlined appearance.
  strongFillText: {
    fill: '#fff',
    stroke: 'none',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.45)',
  },

  secondaryNegative: {
    fill: colors.destructive,
  },

  secondaryNeutral: {
    fill: colors.fgMuted,
  },

  secondaryPositive: {
    fill: colors.success,
  },
});
