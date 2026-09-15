import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { surface } from '@matix/tokens/surface.stylex';
import { hooks } from '@matix/tokens/hooks.stylex';
import { fontSize, fontWeight, lineHeight } from '@matix/tokens/typography.stylex';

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
    paddingBlock: spacing['2.5'],
    paddingInline: spacing['4'],
    fontSize: fontSize.base,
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

  tabSelected: {
    color: colors.fgBase,
    borderBottomColor: colors.primary,
  },

  tabDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },

  tabFocusVisible: {
    boxShadow: `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    borderRadius: radii.sm,
  },

  panel: {
    outline: 'none',
    paddingTop: spacing['4'],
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
    // glass themes hang a nine-slice refraction filter off surface.blur that
    // needs the element to clear 2×GLASS_SLICE on both axes. A 33px-tall bar
    // does not, and its corner tiles would overlap.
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
    borderRadius: radii.sm,
    borderBottomWidth: 0,
    borderBottomStyle: 'none',
    borderBottomColor: 'transparent',
    marginBottom: 0,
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
