import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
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
  // Segmented-control look: light container with a raised active pill.

  listPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.bgSubtle,
    borderBottomWidth: 0,
    borderBottomStyle: 'none',
    borderBottomColor: 'transparent',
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

  tabPillSelected: {
    color: colors.fgBase,
    backgroundColor: colors.bgBase,
    borderBottomColor: 'transparent',
    boxShadow: shadows.sm,
  },
});
