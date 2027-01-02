import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['2'],
  },

  rootHorizontal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  item: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing['2'],
    cursor: 'pointer',
    userSelect: 'none',
  },

  radio: {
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
    borderRadius: radii.full,
    backgroundColor: colors.bgBase,
    flexShrink: 0,
    outline: 'none',
    cursor: 'pointer',
  },

  radioChecked: {
    borderColor: colors.primary,
  },

  // The transparent outline is the ring in forced colors. See Button.
  radioFocusVisible: {
    boxShadow: {
      default: null,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px ${String(colors.borderFocus)}`,
    },
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
    outlineOffset: '2px',
  },

  radioDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },

  indicator: {
    width: '8px',
    height: '8px',
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    display: 'none',
  },

  indicatorChecked: {
    display: 'block',
  },

  label: {
    minWidth: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
  },
});
