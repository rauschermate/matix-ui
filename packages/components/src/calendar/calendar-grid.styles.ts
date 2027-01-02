import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matixui/tokens/typography.stylex';

// `:dir(rtl)` does not survive consumer CSS tooling. See Breadcrumb.
const RTL = ':is([dir="rtl"], [dir="rtl"] *)';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: spacing['3'],
    padding: spacing['3'],
    // Sidebar reads the panel hooks itself, so it cannot reset them for its content.
    backgroundColor: {
      default: `var(${hooks.panelBg}, ${String(colors.bgBase)})`,
      [stylex.when.ancestor('[data-surface]')]:
        `var(${hooks.panelBgNested}, ${String(colors.bgBase)})`,
    },
    backdropFilter: {
      default: `var(${hooks.panelBackdropFilter}, none)`,
      [stylex.when.ancestor('[data-surface]')]: 'none',
    },
    WebkitBackdropFilter: {
      default: `var(${hooks.panelBackdropFilter}, none)`,
      [stylex.when.ancestor('[data-surface]')]: 'none',
    },
    borderRadius: radii.lg,
    fontSize: fontSize.sm,
    userSelect: 'none',
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing['2'],
    paddingInline: spacing['1'],
  },

  title: {
    fontWeight: fontWeight.semibold,
    fontSize: fontSize.sm,
    color: colors.fgBase,
  },

  navButton: {
    padding: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
    borderRadius: radii.md,
    borderWidth: 0,
    borderStyle: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgMuted,
    cursor: 'pointer',
    // Forced colors drops the box-shadow ring and paints the transparent outline instead.
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
    },
    ':disabled': {
      opacity: 0.4,
      cursor: 'not-allowed',
    },
  },

  navIcon: {
    display: 'flex',
    fontSize: '14px',
    transform: { default: 'none', [RTL]: 'scaleX(-1)' },
  },

  navIconRange: {
    display: 'block',
    width: '14px',
    height: '14px',
    fontSize: null,
  },

  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },

  row: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '2px',
  },

  // No gap, so the range band runs unbroken across a week.
  rowRange: {
    gridTemplateColumns: 'repeat(7, 32px)',
    gap: null,
  },

  weekday: {
    width: '32px',
    height: '28px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    color: colors.fgMuted,
  },

  cell: {
    fontFamily: 'inherit',
    width: '32px',
    height: '32px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 0,
    borderStyle: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.bgSubtle,
    },
    color: colors.fgBase,
    fontSize: fontSize.sm,
    cursor: 'pointer',
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    padding: '0px',
    ':focus-visible': {
      boxShadow: `0 0 0 2px ${String(colors.borderFocus)}`,
    },
  },

  cellRange: {
    position: 'relative',
  },

  // Calendar only.
  fade: {
    transitionProperty: 'background-color, color',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease',
  },

  cellOutside: {
    color: colors.fgMuted,
    opacity: 0.4,
  },

  cellToday: {
    fontWeight: fontWeight.semibold,
    color: `var(${hooks.primaryText}, ${String(colors.primary)})`,
  },

  cellDisabled: {
    color: colors.fgMuted,
    opacity: 0.3,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
});
