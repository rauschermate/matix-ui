import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  base: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'inherit',
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    whiteSpace: 'nowrap',
    borderRadius: radii.full,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'transparent',
  },

  // Leading icon wrapper — keeps the glyph optically centered against the text.
  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Variants ──
  // Opts out of the forced-colors backplate, which hides HighlightText. See Button.
  solid: {
    forcedColorAdjust: 'none',
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    borderColor: colors.primary,
  },
  outline: {
    backgroundColor: 'transparent',
    color: colors.fgBase,
    borderColor: colors.border,
  },
  // Primary-tinted, with the same two expressions Button and IconButton use —
  // `soft` has to mean one thing across the library, and the customize preview
  // renders a soft Button next to a soft Badge. This also makes soft the primary
  // member of the tinted family below (successBg/success, infoBg/info, …).
  soft: {
    backgroundColor: `color-mix(in oklab, ${String(colors.primary)} 10%, ${String(colors.bgBase)})`,
    color: `color-mix(in oklab, ${String(colors.primary)} 50%, ${String(colors.fgBase)})`,
    borderColor: `color-mix(in oklab, ${String(colors.primary)} 10%, ${String(colors.bgBase)})`,
  },
  success: {
    backgroundColor: colors.successBg,
    color: colors.success,
    borderColor: colors.successBg,
  },
  warning: {
    backgroundColor: colors.warningBg,
    color: colors.warning,
    borderColor: colors.warningBg,
  },
  info: {
    backgroundColor: colors.infoBg,
    color: colors.info,
    borderColor: colors.infoBg,
  },
  destructive: {
    backgroundColor: colors.destructiveBg,
    color: colors.destructive,
    borderColor: colors.destructiveBg,
  },

  // ── Sizes ──
  sm: {
    paddingBlock: spacing['0.5'],
    paddingInline: spacing['2'],
    fontSize: fontSize.xs,
    gap: spacing['1'],
  },
  md: {
    paddingBlock: spacing['1'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.xs,
    gap: spacing['1'],
  },
  lg: {
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['3'],
    fontSize: fontSize.sm,
    gap: spacing['1.5'],
  },

  // ── Icon-only ──
  // Square the horizontal padding down to match each size's vertical padding so
  // an icon-only badge reads as a round pill rather than a stretched stadium.
  smIconOnly: {
    paddingInline: spacing['0.5'],
  },
  mdIconOnly: {
    paddingInline: spacing['1'],
  },
  lgIconOnly: {
    paddingInline: spacing['1.5'],
  },
});
