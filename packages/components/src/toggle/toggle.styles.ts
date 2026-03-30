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
    borderRadius: '6px',
    cursor: 'pointer',
    userSelect: 'none',
    outline: 'none',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'transparent',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgSubtle,
    WebkitTapHighlightColor: 'transparent',
  },

  // ── Sizes ──
  sm: { paddingBlock: '6px',  paddingInline: '10px', fontSize: '13px' },
  md: { paddingBlock: '8px',  paddingInline: '12px', fontSize: '14px' },
  lg: { paddingBlock: '10px', paddingInline: '14px', fontSize: '15px' },

  // ── States ──
  pressed: {
    backgroundColor: colors.bgMuted,
    color: colors.fgBase,
    borderColor: colors.border,
  },
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  focusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
  },
});
