import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

export const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'inherit',
    fontWeight: 500,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    borderRadius: '9999px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'transparent',
  },

  // ── Variants ──
  solid: {
    backgroundColor: colors.accent,
    color: colors.accentFg,
    borderColor: colors.accent,
  },
  outline: {
    backgroundColor: 'transparent',
    color: colors.fgBase,
    borderColor: colors.border,
  },
  soft: {
    backgroundColor: colors.bgSubtle,
    color: colors.fgSubtle,
    borderColor: colors.bgSubtle,
  },

  // ── Sizes ──
  sm: { paddingBlock: '2px',  paddingInline: '8px',  fontSize: '11px', gap: '4px' },
  md: { paddingBlock: '4px',  paddingInline: '10px', fontSize: '12px', gap: '4px' },
});
