import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { radii } from '@matix/tokens/radii.stylex';

export const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    fontFamily: 'inherit',
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: radii.md,
    cursor: 'pointer',
    userSelect: 'none',
    outline: 'none',
    padding: 0,
    WebkitTapHighlightColor: 'transparent',
  },

  // ── Variants ──
  solid: {
    backgroundColor: {
      default: colors.accent,
      ':hover': colors.accentHover,
      ':active': colors.accentActive,
    },
    color: colors.accentFg,
  },
  outline: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgBase,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgSubtle,
  },
  soft: {
    backgroundColor: {
      default: colors.bgSubtle,
      ':hover': colors.bgMuted,
      ':active': colors.bgSubtle,
    },
    color: colors.fgSubtle,
  },

  // ── Sizes — square aspect ratio. fontSize drives child icon size via 1em. ──
  xs: { width: '24px', height: '24px', fontSize: '14px' },
  sm: { width: '28px', height: '28px', fontSize: '16px' },
  md: { width: '32px', height: '32px', fontSize: '18px' },
  lg: { width: '40px', height: '40px', fontSize: '20px' },

  // ── States ──
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  focusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },
});
