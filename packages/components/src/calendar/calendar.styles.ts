import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

export const styles = stylex.create({
  // The range calendar has no frame of its own.
  framed: {
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    color: colors.fgBase,
  },

  // Opts out of the forced-colors backplate, which hides HighlightText. See Button.
  cellSelected: {
    forcedColorAdjust: 'none',
    backgroundColor: {
      default: colors.primary,
      ':hover': colors.primaryHover,
    },
    color: colors.onPrimary,
  },
});
