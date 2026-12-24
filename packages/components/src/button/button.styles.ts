import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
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
    gap: spacing['1.5'],
    fontFamily: 'inherit',
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    // Each size sets a height with room for a 1px border, so every variant is
    // as tall as the outline Button, an Input, and a Select of that size.
    boxSizing: 'border-box',
    borderWidth: 0,
    borderStyle: 'none',
    borderRadius: `var(${hooks.btnRadius}, ${String(radii.md)})`,
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    // Forced colors removes box shadows but paints a transparent outline in a
    // system colour, so the outline is the focus ring there.
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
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
    // A pseudo block compiles to its own key, so a variant's boxShadow does not
    // replace the focus ring.
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
  },

  // ── Variants ──
  // Solid states fall back to the solid rest hook BEFORE the base state hook: a
  // theme that styles solid on its own (Clay, Skeuomorphic) keeps its states in
  // that family, and a theme that only sets base hooks (Modern) still gets them.
  // Forced colors paints a Canvas backplate behind text, and HighlightText on
  // that backplate disappears. The fill tokens are already system colours, so
  // solid fills opt out and keep the Highlight / HighlightText pair. A theme
  // image would then cover the fill, so forced colors drops it.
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
  // Variants expose per-variant `--mtx-btn-<variant>-*` hooks. Each hook falls
  // back through the shared base hook to the token default, so themes that only
  // set base hooks (or none) render exactly as before — only a theme that opts a
  // variant in (e.g. Liquid Glass) changes it.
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
    color: `var(${hooks.btnGhostColor}, ${String(colors.fgBase)})`,
  },
  // Soft is the primary-tinted variant: bg is a whisper of primary over the page
  // background, text is the primary steeped toward fgBase — "darker primary" in
  // light appearance, lighter in dark, readable on the tint either way. All
  // three mix over token vars, so the whole variant follows the primary seed.
  // (Outline and ghost stay neutral: their hover states are base-derived.)
  //
  // 50% text, not 55%: at 55% ten of 84 measured primary/state pairs miss AA
  // against their own tint (pale yellows and limes worst, #fef08a at 4.10).
  // 50% clears every one with 4.83 to spare.
  //
  // A theme that doesn't want the tint sets --mtx-btn-soft-bg rather than
  // painting a background-image over it. Badge's soft variant mirrors these
  // same two expressions.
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
  link: {
    backgroundColor: 'transparent',
    backgroundImage: `var(${hooks.btnLinkImage}, var(${hooks.btnImage}, none))`,
    boxShadow: `var(${hooks.btnLinkShadow}, var(${hooks.btnShadow}, none))`,
    backdropFilter: `var(${hooks.btnLinkBackdrop}, var(${hooks.btnBackdropFilter}, none))`,
    WebkitBackdropFilter: `var(${hooks.btnLinkBackdrop}, var(${hooks.btnBackdropFilter}, none))`,
    color: `var(${hooks.btnLinkColor}, ${String(colors.primary)})`,
    borderRadius: '0px',
    textDecoration: {
      default: `var(${hooks.btnLinkDecoration}, none)`,
      ':hover': `var(${hooks.btnLinkDecorationHover}, underline)`,
    },
    textDecorationColor: {
      default: `var(${hooks.btnLinkDecorationColor}, currentColor)`,
      ':hover': `var(${hooks.btnLinkDecorationColorHover}, currentColor)`,
    },
    textUnderlineOffset: `var(${hooks.btnLinkUnderlineOffset}, auto)`,
  },
  // Destructive follows the soft hook pattern, so an app can swap the solid
  // fill for a tint (shadcn's look). Hover and active fall back through the
  // rest hook: a theme that sets only --mtx-btn-destructive-bg must not flip
  // to the solid token on hover.
  destructive: {
    forcedColorAdjust: 'none',
    backgroundColor: {
      default: `var(${hooks.btnDestructiveBg}, ${String(colors.destructive)})`,
      ':hover': `var(${hooks.btnDestructiveBgHover}, var(${hooks.btnDestructiveBg}, ${String(colors.destructiveHover)}))`,
      ':active': `var(${hooks.btnDestructiveBgActive}, var(${hooks.btnDestructiveBg}, ${String(colors.destructiveActive)}))`,
    },
    backgroundImage: {
      default: `var(${hooks.btnDestructiveImage}, var(${hooks.btnImage}, none))`,
      ':hover': `var(${hooks.btnDestructiveImageHover}, var(${hooks.btnImageHover}, var(${hooks.btnImage}, none)))`,
      ':active': `var(${hooks.btnDestructiveImage}, var(${hooks.btnImageActive}, var(${hooks.btnImage}, none)))`,
      [HC]: 'none',
    },
    boxShadow: {
      default: `var(${hooks.btnDestructiveShadow}, var(${hooks.btnShadow}, none))`,
      ':hover': `var(${hooks.btnDestructiveShadowHover}, var(${hooks.btnShadowHover}, var(${hooks.btnShadow}, none)))`,
      ':active': `var(${hooks.btnDestructiveShadow}, var(${hooks.btnShadowActive}, var(${hooks.btnShadow}, none)))`,
    },
    color: `var(${hooks.btnDestructiveColor}, ${String(colors.onDestructive)})`,
    borderWidth: `var(${hooks.btnDestructiveBorderWidth}, 0)`,
    borderStyle: 'solid',
    borderColor: `var(${hooks.btnDestructiveBorder}, transparent)`,
  },

  // ── Sizes ──
  // Inline padding tightens by one step on the side that holds an icon:
  // visual centering reads better since icons carry their own optical padding.
  // Applied before the variant, so link keeps its square corners.
  xsRadius: {
    borderRadius: `var(${hooks.btnRadius}, ${String(radii.sm)})`,
  },
  xs: {
    height: `calc(${String(fontSize.xs)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1'])} + 2px)`,
    paddingBlock: spacing['1'],
    paddingInlineStart: { default: spacing['2'], ':has(> svg:first-child)': spacing['1.5'] },
    paddingInlineEnd: { default: spacing['2'], ':has(> svg:last-child)': spacing['1.5'] },
    fontSize: fontSize.xs,
  },
  sm: {
    height: `calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2px)`,
    paddingBlock: spacing['1.5'],
    paddingInlineStart: { default: spacing['3'], ':has(> svg:first-child)': spacing['2.5'] },
    paddingInlineEnd: { default: spacing['3'], ':has(> svg:last-child)': spacing['2.5'] },
    fontSize: fontSize.sm,
  },
  md: {
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2px)`,
    paddingBlock: spacing['2'],
    paddingInlineStart: { default: spacing['4'], ':has(> svg:first-child)': spacing['3'] },
    paddingInlineEnd: { default: spacing['4'], ':has(> svg:last-child)': spacing['3'] },
    fontSize: fontSize.base,
  },
  lg: {
    height: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2.5'])} + 2px)`,
    paddingBlock: spacing['2.5'],
    paddingInlineStart: { default: spacing['5'], ':has(> svg:first-child)': spacing['4'] },
    paddingInlineEnd: { default: spacing['5'], ':has(> svg:last-child)': spacing['4'] },
    fontSize: fontSize.md,
  },

  // ── States ──
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
});
