import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

export const styles = stylex.create({
  // Menu.Trigger renders a bare <button> with no default styling. The full
  // radius lets the round Avatar show through cleanly, and this adds the
  // focus-visible ring Button ships.
  userMenuTrigger: {
    borderRadius: radii.full,
    borderWidth: 0,
    borderStyle: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    outline: 'none',
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },
});
