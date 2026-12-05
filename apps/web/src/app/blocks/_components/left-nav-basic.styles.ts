import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  // Layout Button has no variant for — color/hover/focus come from Button itself.
  navRow: {
    width: '100%',
    justifyContent: 'flex-start',
    textAlign: 'start',
    gap: spacing['2.5'],
    paddingInlineEnd: spacing['2'],
  },

  // Collapsible.Trigger already ships layout + a focus-visible ring; this only
  // matches the row's visual rhythm to the sibling NavButtons.
  nestedTrigger: {
    width: '100%',
    boxSizing: 'border-box',
    gap: spacing['2.5'],
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2'],
    borderRadius: radii.md,
    fontSize: fontSize.sm,
    color: colors.fgMuted,
  },

  // Menu.Trigger renders a bare <button> with no default styling, so this
  // resets browser button chrome and adds the focus-visible ring Button ships.
  userTrigger: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2.5'],
    padding: spacing['2'],
    borderRadius: radii.lg,
    borderWidth: 0,
    borderStyle: 'none',
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    color: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
    outline: 'none',
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },
});
