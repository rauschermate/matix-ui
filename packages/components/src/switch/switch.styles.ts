import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['2'],
    cursor: 'pointer',
    userSelect: 'none',
  },

  track: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    width: '40px',
    height: '22px',
    borderRadius: radii.full,
    backgroundColor: {
      default: colors.bgMuted,
    },
    borderWidth: '0',
    padding: '2px',
    cursor: 'pointer',
    outline: 'none',
    flexShrink: 0,
    transitionProperty: 'background-color',
    transitionDuration: '150ms',
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  trackChecked: {
    backgroundColor: colors.accent,
  },

  trackFocusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  trackDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },

  thumb: {
    display: 'block',
    width: '18px',
    height: '18px',
    borderRadius: radii.full,
    backgroundColor: colors.bgBase,
    boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
    transitionProperty: 'transform',
    transitionDuration: '150ms',
    transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  thumbChecked: {
    transform: 'translateX(18px)',
  },

  label: {
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },
});
