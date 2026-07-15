import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { motion } from '@matix/tokens/motion.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';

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

  cellValue: {
    fill: colors.fgMuted,
    fontSize: fontSize.xs,
    fontVariantNumeric: 'tabular-nums',
    userSelect: 'none',
  },

  // Solid and gradient cells can cross light and dark palette values. The
  // opposing accent pair forms a subtle halo around the glyphs in either
  // color scheme without encoding another data dimension.
  strongFillText: {
    fill: colors.accentFg,
    stroke: colors.accent,
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    paintOrder: 'stroke fill',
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
