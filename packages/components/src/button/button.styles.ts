import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['1.5'],
    fontFamily: 'inherit',
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: radii.md,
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
      default: colors.bgSubtle,
      ':hover': colors.bgMuted,
      ':active': colors.bgSubtle,
    },
    color: colors.fgSubtle,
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
  destructive: {
    backgroundColor: {
      default: colors.destructive,
      ':hover': colors.destructive,
      ':active': colors.destructive,
    },
    color: colors.destructiveFg,
    filter: {
      default: 'none',
      ':hover': 'brightness(0.92)',
      ':active': 'brightness(0.85)',
    },
  },

  // ── Sizes ──
  // Inline padding tightens by one step on the side that holds an icon:
  // visual centering reads better since icons carry their own optical padding.
  xs: {
    paddingBlock: spacing['1'],
    paddingInlineStart: { default: spacing['2'], ':has(> svg:first-child)': spacing['1.5'] },
    paddingInlineEnd:   { default: spacing['2'], ':has(> svg:last-child)':  spacing['1.5'] },
    fontSize: fontSize.xs,
  },
  sm: {
    paddingBlock: spacing['1.5'],
    paddingInlineStart: { default: spacing['3'], ':has(> svg:first-child)': spacing['2.5'] },
    paddingInlineEnd:   { default: spacing['3'], ':has(> svg:last-child)':  spacing['2.5'] },
    fontSize: fontSize.sm,
  },
  md: {
    paddingBlock: spacing['2'],
    paddingInlineStart: { default: spacing['4'], ':has(> svg:first-child)': spacing['3'] },
    paddingInlineEnd:   { default: spacing['4'], ':has(> svg:last-child)':  spacing['3'] },
    fontSize: fontSize.base,
  },
  lg: {
    paddingBlock: spacing['2.5'],
    paddingInlineStart: { default: spacing['5'], ':has(> svg:first-child)': spacing['4'] },
    paddingInlineEnd:   { default: spacing['5'], ':has(> svg:last-child)':  spacing['4'] },
    fontSize: fontSize.md,
  },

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
