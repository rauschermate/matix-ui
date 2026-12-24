import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

const HC = '@media (forced-colors: active)';

export const styles = stylex.create({
  // Theme-driven visual hooks. Themes set the `--mtx-btn-*` custom properties on
  // `:root[data-theme="..."]`; the component consumes them with safe fallbacks
  // so the Swiss theme (no overrides) renders cleanly.
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: `var(${hooks.btnRadius}, ${String(radii.md)})`,
    cursor: 'pointer',
    userSelect: 'none',
    outline: 'none',
    padding: 0,
    WebkitTapHighlightColor: 'transparent',
    backgroundImage: {
      default: `var(${hooks.btnImage}, none)`,
      ':hover': `var(${hooks.btnImageHover}, var(${hooks.btnImage}, none))`,
      ':active': `var(${hooks.btnImageActive}, var(${hooks.btnImage}, none))`,
    },
    boxShadow: {
      default: `var(${hooks.btnShadow}, none)`,
      ':hover': `var(${hooks.btnShadowHover}, var(${hooks.btnShadow}, none))`,
      ':active': `var(${hooks.btnShadowActive}, var(${hooks.btnShadow}, none))`,
    },
    transform: {
      default: `var(${hooks.btnTransform}, none)`,
      ':hover': `var(${hooks.btnTransformHover}, none)`,
      ':active': `var(${hooks.btnTransformActive}, none)`,
    },
    backdropFilter: {
      default: `var(${hooks.btnBackdropFilter}, none)`,
      ':hover': `var(${hooks.btnBackdropFilterHover}, var(${hooks.btnBackdropFilter}, none))`,
    },
    WebkitBackdropFilter: {
      default: `var(${hooks.btnBackdropFilter}, none)`,
      ':hover': `var(${hooks.btnBackdropFilterHover}, var(${hooks.btnBackdropFilter}, none))`,
    },
  },

  // ── Variants ──
  // Forced colors would paint a Canvas backplate behind the glyph and hide it.
  // The fill tokens are system colours already, as on Button.
  solid: {
    forcedColorAdjust: 'none',
    backgroundColor: {
      default: colors.primary,
      ':hover': colors.primaryHover,
      ':active': colors.primaryActive,
    },
    color: colors.onPrimary,
    backgroundImage: {
      default: `var(${hooks.btnSolidImage}, var(${hooks.btnImage}, none))`,
      ':hover': `var(${hooks.btnSolidImageHover}, var(${hooks.btnSolidImage}, var(${hooks.btnImageHover}, var(${hooks.btnImage}, none))))`,
      ':active': `var(${hooks.btnSolidImageActive}, var(${hooks.btnSolidImage}, var(${hooks.btnImageActive}, var(${hooks.btnImage}, none))))`,
      [HC]: 'none',
    },
    boxShadow: {
      default: `var(${hooks.btnSolidShadow}, var(${hooks.btnShadow}, none))`,
      ':hover': `var(${hooks.btnSolidShadowHover}, var(${hooks.btnSolidShadow}, var(${hooks.btnShadowHover}, var(${hooks.btnShadow}, none))))`,
      ':active': `var(${hooks.btnSolidShadowActive}, var(${hooks.btnSolidShadow}, var(${hooks.btnShadowActive}, var(${hooks.btnShadow}, none))))`,
    },
  },
  // Per-variant `--mtx-btn-<variant>-*` hooks mirror the Button component so a
  // theme (e.g. Liquid Glass) drives both through the same custom properties.
  // Fallbacks chain to the shared base hook → token default, so untouched
  // themes are unchanged.
  outline: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    backgroundImage: {
      default: `var(${hooks.btnOutlineImage}, var(${hooks.btnImage}, none))`,
      ':hover': `var(${hooks.btnOutlineImageHover}, var(${hooks.btnImageHover}, var(${hooks.btnImage}, none)))`,
    },
    boxShadow: {
      default: `var(${hooks.btnOutlineShadow}, var(${hooks.btnShadow}, none))`,
      ':hover': `var(${hooks.btnOutlineShadowHover}, var(${hooks.btnShadowHover}, var(${hooks.btnShadow}, none)))`,
    },
    color: `var(${hooks.btnOutlineColor}, ${String(colors.fgBase)})`,
    borderWidth: `var(${hooks.btnOutlineBorderWidth}, 1px)`,
    borderStyle: 'solid',
    borderColor: `var(${hooks.btnOutlineBorder}, ${String(colors.border)})`,
  },
  ghost: {
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
      ':active': colors.bgMuted,
    },
    backgroundImage: {
      default: `var(${hooks.btnGhostImage}, var(${hooks.btnImage}, none))`,
      ':hover': `var(${hooks.btnGhostImageHover}, var(${hooks.btnImageHover}, var(${hooks.btnImage}, none)))`,
    },
    boxShadow: {
      default: `var(${hooks.btnGhostShadow}, var(${hooks.btnShadow}, none))`,
      ':hover': `var(${hooks.btnGhostShadowHover}, var(${hooks.btnShadowHover}, var(${hooks.btnShadow}, none)))`,
    },
    backdropFilter: {
      default: `var(${hooks.btnGhostBackdrop}, var(${hooks.btnBackdropFilter}, none))`,
      ':hover': `var(${hooks.btnGhostBackdropHover}, var(${hooks.btnBackdropFilterHover}, var(${hooks.btnBackdropFilter}, none)))`,
    },
    WebkitBackdropFilter: {
      default: `var(${hooks.btnGhostBackdrop}, var(${hooks.btnBackdropFilter}, none))`,
      ':hover': `var(${hooks.btnGhostBackdropHover}, var(${hooks.btnBackdropFilterHover}, var(${hooks.btnBackdropFilter}, none)))`,
    },
    color: `var(${hooks.btnGhostColor}, ${String(colors.fgMuted)})`,
  },
  // Primary-tinted soft — same recipe as Button so the two read as one family.
  soft: {
    backgroundColor: {
      default: `var(${hooks.btnSoftBg}, color-mix(in oklab, ${String(colors.primary)} 10%, ${String(colors.bgBase)}))`,
      ':hover': `var(${hooks.btnSoftBgHover}, color-mix(in oklab, ${String(colors.primary)} 16%, ${String(colors.bgBase)}))`,
      ':active': `var(${hooks.btnSoftBgActive}, var(${hooks.btnSoftBg}, color-mix(in oklab, ${String(colors.primary)} 10%, ${String(colors.bgBase)})))`,
    },
    backgroundImage: {
      default: `var(${hooks.btnSoftImage}, var(${hooks.btnImage}, none))`,
      ':hover': `var(${hooks.btnSoftImageHover}, var(${hooks.btnImageHover}, var(${hooks.btnImage}, none)))`,
    },
    boxShadow: {
      default: `var(${hooks.btnSoftShadow}, var(${hooks.btnShadow}, none))`,
      ':hover': `var(${hooks.btnSoftShadowHover}, var(${hooks.btnShadowHover}, var(${hooks.btnShadow}, none)))`,
    },
    color: `var(${hooks.btnSoftColor}, color-mix(in oklab, ${String(colors.primary)} 50%, ${String(colors.fgBase)}))`,
    borderWidth: `var(${hooks.btnSoftBorderWidth}, 0)`,
    borderStyle: 'solid',
    borderColor: `var(${hooks.btnSoftBorder}, transparent)`,
  },

  // ── Sizes — square aspect ratio. fontSize drives child icon size via 1em. ──
  // Square, and as tall as a Button of the same size.
  xs: {
    width: `calc(${String(fontSize.xs)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1'])} + 2px)`,
    height: `calc(${String(fontSize.xs)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1'])} + 2px)`,
    fontSize: '14px',
  },
  sm: {
    width: `calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2px)`,
    height: `calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2px)`,
    fontSize: '16px',
  },
  md: {
    width: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    fontSize: '18px',
  },
  lg: {
    width: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2.5'])} + 2px)`,
    height: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2.5'])} + 2px)`,
    fontSize: '20px',
  },

  withCount: {
    position: 'relative',
  },
  count: {
    position: 'absolute',
    top: '-4px',
    insetInlineEnd: '-4px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    minWidth: '16px',
    height: '16px',
    paddingInline: '4px',
    borderRadius: radii.full,
    backgroundColor: colors.destructive,
    color: colors.onDestructive,
    // The ring cuts the dot out of the icon behind it.
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}`,
    fontSize: '10px',
    fontWeight: fontWeight.semibold,
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',
    pointerEvents: 'none',
    forcedColorAdjust: 'none',
  },

  // ── States ──
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  // The transparent outline is the ring in forced colors. See Button.
  focusVisible: {
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
      outline: '2px solid transparent',
      outlineOffset: '2px',
    },
  },
});
