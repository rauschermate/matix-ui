import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    verticalAlign: 'middle',
    userSelect: 'none',
    borderRadius: '9999px',
    overflow: 'hidden',
    flexShrink: 0,
  },

  // ── Sizes ──
  sm: { width: '32px', height: '32px', fontSize: '12px' },
  md: { width: '40px', height: '40px', fontSize: '14px' },
  lg: { width: '48px', height: '48px', fontSize: '16px' },

  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: 'inherit',
  },

  fallback: {
    position: 'absolute',
    inset: '0px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgMuted,
    color: colors.fgSubtle,
    fontFamily: 'inherit',
    fontWeight: 500,
    lineHeight: 1,
    borderRadius: 'inherit',
  },
});
