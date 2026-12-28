import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing['2'],
    fontFamily: 'inherit',
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    boxSizing: 'border-box',
    borderRadius: `var(${hooks.btnRadius}, ${String(radii.md)})`,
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
  // An explicit height, so an icon inside does not make the Toggle taller
  // than a Button of the same size.
  sm: {
    height: `calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2px)`,
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.sm,
  },
  md: {
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
  },
  lg: {
    height: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2.5'])} + 2px)`,
    paddingBlock: spacing['2.5'],
    paddingInline: spacing['3.5'],
    fontSize: fontSize.md,
  },

  // ── States ──
  // Forced colors paints bgMuted as Canvas, so the pressed state takes Highlight there.
  pressed: {
    forcedColorAdjust: 'none',
    backgroundColor: {
      default: `var(${hooks.togglePressedBg}, ${String(colors.bgMuted)})`,
      '@media (forced-colors: active)': 'Highlight',
    },
    color: { default: colors.fgBase, '@media (forced-colors: active)': 'HighlightText' },
    borderColor: `var(${hooks.togglePressedBorderColor}, ${String(colors.border)})`,
  },
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  // The transparent outline is the ring in forced colors. See Button.
  focusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
  },
});
