import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: '20px',
    touchAction: 'none',
    userSelect: 'none',
  },

  rootVertical: {
    flexDirection: 'column',
    width: '20px',
    height: '200px',
  },

  track: {
    position: 'relative',
    flexGrow: 1,
    height: '4px',
    backgroundColor: colors.bgMuted,
    borderRadius: radii.full,
    overflow: 'hidden',
  },

  trackVertical: {
    width: '4px',
    height: '100%',
    flexGrow: 1,
  },

  fill: {
    position: 'absolute',
    insetBlockStart: 0,
    insetBlockEnd: 0,
    insetInlineStart: 0,
    backgroundColor: colors.accent,
    borderRadius: radii.full,
  },

  thumb: {
    position: 'absolute',
    display: 'block',
    width: '18px',
    height: '18px',
    borderRadius: radii.full,
    backgroundColor: colors.bgBase,
    borderWidth: '2px',
    borderStyle: 'solid',
    borderColor: colors.accent,
    outline: 'none',
    cursor: 'pointer',
    transform: 'translate(-50%, -50%)',
    top: '50%',
    boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
    transitionProperty: 'box-shadow',
    transitionDuration: '150ms',
  },

  thumbFocusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },

  thumbDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },

  output: {
    fontSize: fontSize.xs,
    color: colors.fgMuted,
    marginInlineStart: spacing['2'],
    minWidth: '28px',
    textAlign: 'right',
  },
});
