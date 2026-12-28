import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['2'],
    cursor: 'pointer',
    userSelect: 'none',
  },

  rootDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },

  checkbox: {
    boxSizing: 'border-box',
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '16px',
    height: '16px',
    borderWidth: '1px',
    borderStyle: 'solid',
    // Same hook the Input and Textarea border reads, so a theme that restyles
    // field edges moves this boundary with them instead of leaving it behind
    // on the raw token. A theme can also set this boundary alone.
    borderColor: {
      default: `var(${hooks.checkBorderColor}, var(${hooks.fieldBorderColor}, ${String(colors.border)}))`,
    },
    borderRadius: radii.sm,
    backgroundColor: {
      default: colors.bgBase,
    },
    flexShrink: 0,
    outline: 'none',
  },

  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  checkboxIndeterminate: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  // The transparent outline is the ring in forced colors. See Button.
  checkboxFocusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
  },

  indicator: {
    fontSize: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.onPrimary,
    width: '10px',
    height: '10px',
  },

  label: {
    minWidth: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },
});
