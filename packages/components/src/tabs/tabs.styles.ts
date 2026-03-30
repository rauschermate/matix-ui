import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
  },

  list: {
    display: 'flex',
    alignItems: 'center',
    gap: '0px',
    borderBottom: `1px solid ${String(colors.border)}`,
    flexShrink: 0,
  },

  // Vertical orientation
  listVertical: {
    flexDirection: 'column',
    borderBottom: 'none',
    borderRight: `1px solid ${String(colors.border)}`,
  },

  tab: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBlock: '10px',
    paddingInline: '16px',
    fontSize: '14px',
    fontWeight: 500,
    lineHeight: 1,
    color: colors.fgMuted,
    cursor: 'pointer',
    outline: 'none',
    userSelect: 'none',
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderBottomWidth: '2px',
    borderBottomStyle: 'solid',
    borderBottomColor: 'transparent',
    marginBottom: '-1px',
    whiteSpace: 'nowrap',
    transition: 'color 100ms ease, border-color 100ms ease',
  },

  tabHover: {
    color: {
      ':hover': colors.fgBase,
    },
  },

  tabSelected: {
    color: colors.fgBase,
    borderBottomColor: colors.accent,
  },

  tabDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  tabFocusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    borderRadius: '4px',
  },

  panel: {
    outline: 'none',
    paddingTop: '16px',
  },
});
