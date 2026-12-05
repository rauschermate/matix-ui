import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';

// Mirrors the `.mobile-nav-row` / `.mobile-nav-back` rhythm (globals.css) so
// the two Button-based rows sit flush with their raw-button siblings.
export const styles = stylex.create({
  navRowButton: {
    display: 'flex',
    width: '100%',
    justifyContent: 'space-between',
    paddingBlock: spacing['2.5'],
    paddingInlineStart: spacing['3'],
    paddingInlineEnd: spacing['3'],
    fontSize: fontSize.base,
    fontWeight: fontWeight.normal,
  },
  backButton: {
    justifyContent: 'flex-start',
    gap: spacing['1.5'],
    paddingBlock: spacing['2'],
    paddingInlineStart: spacing['3'],
    paddingInlineEnd: spacing['3'],
    marginBottom: spacing['1'],
    fontSize: fontSize.sm,
    fontWeight: fontWeight.normal,
    color: {
      default: colors.fgSubtle,
      ':hover': colors.fgBase,
    },
  },
});
