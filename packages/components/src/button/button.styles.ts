import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

export const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'inherit',
    fontWeight: 500,
    lineHeight: 1,
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    outline: 'none',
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
    color: colors.fgBase,
  },
  soft: {
    backgroundColor: {
      default: colors.bgMuted,
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    color: colors.fgBase,
  },
  link: {
    backgroundColor: 'transparent',
    color: colors.accent,
    paddingBlock: '0px',
    paddingInline: '0px',
    borderRadius: '0px',
    textDecoration: {
      default: 'none',
      ':hover': 'underline',
    },
  },

  // ── Sizes ──
  xs: { paddingBlock: '4px',  paddingInline: '8px',  fontSize: '12px', borderRadius: '4px' },
  sm: { paddingBlock: '6px',  paddingInline: '12px', fontSize: '13px', borderRadius: '5px' },
  md: { paddingBlock: '8px',  paddingInline: '16px', fontSize: '14px', borderRadius: '6px' },
  lg: { paddingBlock: '10px', paddingInline: '20px', fontSize: '15px', borderRadius: '8px' },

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
