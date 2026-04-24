import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { surface } from '@matix/tokens/surface.stylex';

export const styles = stylex.create({
  viewport: {
    position: 'fixed',
    insetBlockEnd: spacing['4'],
    insetInlineEnd: spacing['4'],
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['2'],
    zIndex: 9999,
    maxWidth: '420px',
    width: '100%',
    pointerEvents: 'none',
  },

  viewportTop: {
    insetBlockEnd: 'auto',
    insetBlockStart: spacing['4'],
  },

  viewportTopCenter: {
    insetBlockEnd: 'auto',
    insetBlockStart: spacing['4'],
    insetInlineEnd: '50%',
    transform: 'translateX(50%)',
  },

  viewportBottomCenter: {
    insetBlockEnd: spacing['4'],
    insetInlineEnd: '50%',
    transform: 'translateX(50%)',
  },

  toast: {
    position: 'relative',
    display: 'flex',
    alignItems: 'flex-start',
    gap: spacing['3'],
    paddingBlock: spacing['3'],
    paddingInline: spacing['4'],
    backgroundColor: surface.bg,
    backdropFilter: surface.blur,
    WebkitBackdropFilter: surface.blur,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: shadows.lg,
    pointerEvents: 'auto',
    width: '100%',
    boxSizing: 'border-box',
    animationFillMode: 'forwards',
  },

  toastEnter: {
    animationName: 'slideInFromBottom',
    animationDuration: '250ms',
    animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  toastEnterReduced: {
    animationName: 'fadeIn',
    animationDuration: '150ms',
    animationTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },

  toastInfo: {
    borderInlineStartWidth: '4px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.info,
  },

  toastSuccess: {
    borderInlineStartWidth: '4px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.success,
  },

  toastWarning: {
    borderInlineStartWidth: '4px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.warning,
  },

  toastError: {
    borderInlineStartWidth: '4px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors.destructive,
  },

  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['0.5'],
    minWidth: 0,
  },

  title: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.snug,
    color: colors.fgBase,
  },

  description: {
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  closeButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    flexShrink: 0,
    color: colors.fgMuted,
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    borderRadius: radii.sm,
    outline: 'none',
    ':hover': {
      color: colors.fgBase,
      backgroundColor: colors.bgSubtle,
    },
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
    },
  },

  iconWrapper: {
    flexShrink: 0,
    width: '18px',
    height: '18px',
    marginBlockStart: '1px',
  },

  iconInfo: { color: colors.info },
  iconSuccess: { color: colors.success },
  iconWarning: { color: colors.warning },
  iconError: { color: colors.destructive },
});
