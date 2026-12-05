import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

export const styles = stylex.create({
  // Card.root already supplies border, radius and shadow — only the
  // positioning Card has no variant for lives here.
  sidebar: {
    height: 'calc(100vh - 32px)',
    position: 'sticky',
    top: spacing['4'],
  },

  // Menu.Trigger renders a bare <button> with no default styling, so this
  // resets browser button chrome and adds the focus-visible ring Button ships.
  teamTrigger: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing['2.5'],
    padding: spacing['3'],
    borderWidth: 0,
    borderBottomWidth: '1px',
    borderStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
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

  // Layout Button has no variant for — color/hover/focus come from Button itself.
  navRow: {
    width: '100%',
    justifyContent: 'flex-start',
    textAlign: 'start',
    gap: spacing['2.5'],
    paddingBlock: spacing['2'],
    paddingInline: spacing['2.5'],
    borderRadius: radii.lg,
  },
});
