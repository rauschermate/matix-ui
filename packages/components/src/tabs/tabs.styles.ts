import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { shadows } from '@matixui/tokens/shadows.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const listMarker = stylex.defaultMarker();

// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
  },

  rootVertical: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  // A list wider than its parent scrolls instead of overflowing it. The
  // baseline is an inset shadow, not a border, so the tab indicators sit inside
  // the scroll box and are not clipped.
  list: {
    display: 'flex',
    alignItems: 'center',
    gap: '0px',
    boxShadow: `inset 0 -1px 0 ${String(colors.border)}`,
    flexShrink: 0,
    boxSizing: 'border-box',
    maxWidth: '100%',
    overflowX: 'auto',
    scrollbarWidth: 'none',
  },

  // The baseline moves to the inline end. A shadow has no logical sides, hence the RTL case.
  listVertical: {
    flexDirection: 'column',
    alignItems: 'stretch',
    overflowX: 'visible',
    boxShadow: {
      default: `inset -1px 0 0 ${String(colors.border)}`,
      [RTL]: `inset 1px 0 0 ${String(colors.border)}`,
    },
  },

  // Tabs.List carries the default marker and `data-variant`. A Tab reads the
  // List variant through `when.ancestor`, so it needs no React Context.
  // StyleX resolves `when` only inline in `create`, hence the repetition.
  tab: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBlock: {
      default: spacing['2.5'],
      [stylex.when.ancestor('[data-variant="pill"]')]: spacing['1.5'],
    },
    paddingInline: {
      default: spacing['4'],
      [stylex.when.ancestor('[data-variant="pill"]')]: spacing['3'],
    },
    fontSize: {
      default: fontSize.base,
      [stylex.when.ancestor('[data-variant="pill"]')]: fontSize.sm,
    },
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.none,
    // Conditional color with explicit default — a second style (tabHover) using
    // { ':hover': X } without a `default` key would nullify the base color via
    // StyleX atomic resolution, so we express both states together here.
    color: {
      default: colors.fgMuted,
      ':hover': colors.fgBase,
    },
    cursor: 'pointer',
    userSelect: 'none',
    backgroundColor: 'transparent',
    borderRadius: {
      default: null,
      [stylex.when.ancestor('[data-variant="pill"]')]:
        `var(${hooks.tabsPillRadius}, ${String(radii.sm)})`,
    },
    borderTopWidth: 0,
    borderInlineStartWidth: 0,
    borderInlineEndWidth: 0,
    borderBottomWidth: { default: '2px', [stylex.when.ancestor('[data-variant="pill"]')]: 0 },
    borderBottomStyle: {
      default: 'solid',
      [stylex.when.ancestor('[data-variant="pill"]')]: 'none',
    },
    borderBottomColor: 'transparent',
    whiteSpace: 'nowrap',
    fontFamily: 'inherit',
    textDecoration: 'none',
    // An inset ring, so the scrolling list cannot clip it.
    outlineOffset: '-4px',
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${String(colors.borderFocus)}`,
    },
    transition: {
      default: 'color 100ms ease, border-color 100ms ease',
      [stylex.when.ancestor('[data-variant="pill"]')]:
        'color 100ms ease, background-color 100ms ease, box-shadow 100ms ease',
    },
  },

  // An explicit `variant="line"` on a Tab wins over a pill List.
  tabLine: {
    paddingBlock: spacing['2.5'],
    paddingInline: spacing['4'],
    fontSize: fontSize.base,
    borderRadius: null,
    borderBottomWidth: '2px',
    borderBottomStyle: 'solid',
    transition: 'color 100ms ease, border-color 100ms ease',
  },

  tabSelected: {
    color: colors.fgBase,
    borderBottomColor: colors.primary,
  },

  tabSelectedInherited: {
    color: colors.fgBase,
    borderBottomColor: {
      default: colors.primary,
      [stylex.when.ancestor('[data-variant="pill"]')]: 'transparent',
    },
    backgroundColor: {
      default: 'transparent',
      [stylex.when.ancestor('[data-variant="pill"]')]: surface.bg,
    },
    backgroundImage: {
      default: null,
      [stylex.when.ancestor('[data-variant="pill"]')]:
        `var(${hooks.tabsPillImage}, ${String(surface.bg)})`,
    },
    boxShadow: {
      default: null,
      [stylex.when.ancestor('[data-variant="pill"]')]:
        `var(${hooks.tabsPillShadow}, ${String(shadows.sm)})`,
    },
  },

  // In a vertical list the indicator moves from the bottom edge to the inline end.
  tabVertical: {
    justifyContent: 'flex-start',
    borderBottomWidth: 0,
    borderInlineEndWidth: { default: '2px', [stylex.when.ancestor('[data-variant="pill"]')]: 0 },
    borderInlineEndStyle: {
      default: 'solid',
      [stylex.when.ancestor('[data-variant="pill"]')]: 'none',
    },
    borderInlineEndColor: 'transparent',
  },

  tabVerticalLine: {
    borderInlineEndWidth: '2px',
    borderInlineEndStyle: 'solid',
  },

  tabVerticalPill: {
    borderInlineEndWidth: 0,
    borderInlineEndStyle: 'none',
  },

  tabVerticalSelected: {
    borderInlineEndColor: colors.primary,
  },

  tabVerticalSelectedInherited: {
    borderInlineEndColor: {
      default: colors.primary,
      [stylex.when.ancestor('[data-variant="pill"]')]: 'transparent',
    },
  },

  tabDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  // Base UI makes the panel a tab stop when it holds no focusable content.
  panel: {
    outline: { default: 'none', ':focus-visible': `2px solid ${String(colors.borderFocus)}` },
    outlineOffset: '2px',
    paddingTop: spacing['4'],
  },

  panelVertical: {
    flex: 1,
    minWidth: 0,
    paddingTop: spacing['2'],
    paddingInlineStart: spacing['4'],
  },

  // ── Pill variant ──────────────────────────────────────────────────
  // Segmented-control look: a recessed container with a raised active pill.
  //
  // The container is a SURFACE, not a flat color. Reading surface.* is what
  // lets a theme's own material carry it — Liquid Glass frosts the bar and
  // blurs what sits behind it, Claymorphic sculpts it — instead of every
  // theme getting the same grey. The default variant stays backgroundless in
  // every theme; this is the one that earns a background.

  listPill: {
    alignSelf: 'flex-start',
    // Assigned to BOTH properties, as every surface component does: the token
    // holds a color in some themes and a gradient in others, and each property
    // ignores the value it can't parse.
    backgroundColor: surface.bgSubtle,
    backgroundImage: `var(${hooks.tabsPillListImage}, ${String(surface.bgSubtle)})`,
    // Its own blur hook, NOT surface.blur. A pill bar is control-scale, and
    // glass themes hang a three-pass refraction filter off surface.blur — a
    // lot of work for a 33px bar, whose rim would be too thin to read anyway.
    backdropFilter: `var(${hooks.tabsPillListBackdrop}, none)`,
    WebkitBackdropFilter: `var(${hooks.tabsPillListBackdrop}, none)`,
    boxShadow: `var(${hooks.tabsPillListShadow}, none)`,
    borderWidth: 0,
    borderStyle: 'none',
    borderColor: 'transparent',
    borderRadius: radii.lg,
    padding: spacing['1'],
    gap: spacing['1'],
  },

  tabPill: {
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['3'],
    fontSize: fontSize.sm,
    borderRadius: `var(${hooks.tabsPillRadius}, ${String(radii.sm)})`,
    borderBottomWidth: 0,
    borderBottomStyle: 'none',
    borderBottomColor: 'transparent',
    transition: 'color 100ms ease, background-color 100ms ease, box-shadow 100ms ease',
  },

  // The raised pill sits ON the container, so it takes the surface's own
  // foreground layer. Under Liquid Glass this is the lighter lens that reads
  // as a second sheet of glass above the bar.
  tabPillSelected: {
    color: colors.fgBase,
    backgroundColor: surface.bg,
    backgroundImage: `var(${hooks.tabsPillImage}, ${String(surface.bg)})`,
    borderBottomColor: 'transparent',
    boxShadow: `var(${hooks.tabsPillShadow}, ${String(shadows.sm)})`,
  },
});
