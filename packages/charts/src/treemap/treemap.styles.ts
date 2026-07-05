import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  // Soft series fill comes from softSlot; the stroke keeps cell identity
  // and doubles as the 1px separation against neighbouring cells.
  cell: {
    strokeWidth: 1,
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
});
