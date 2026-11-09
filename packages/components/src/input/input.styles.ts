import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matix/tokens/hooks.stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { spacing } from '@matix/tokens/spacing.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { fontSize, fontWeight } from '@matix/tokens/typography.stylex';

export const styles = stylex.create({
  wrapper: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    width: '100%',
  },

  base: {
    display: 'block',
    width: '100%',
    fontFamily: 'inherit',
    fontWeight: fontWeight.normal,
    backgroundColor: colors.bgBase,
    // Theme-driven hooks — themes set --mtx-field-* on :root[data-theme="..."].
    backgroundImage: `var(${hooks.fieldImage}, none)`,
    backdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    color: colors.fgBase,
    borderWidth: `var(${hooks.fieldBorderWidth}, 1px)`,
    borderStyle: 'solid',
    borderColor: {
      default: `var(${hooks.fieldBorderColor}, ${String(colors.border)})`,
      ':hover': colors.borderFocus,
      ':focus': colors.borderFocus,
    },
    borderRadius: radii.md,
    outline: 'none',
    appearance: 'none',
    boxSizing: 'border-box',
    '::placeholder': {
      color: colors.fgMuted,
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
      backgroundColor: colors.bgSubtle,
    },
    // Focus ring color flows through `${hooks.fieldRing}` (default borderFocus);
    // the `invalid` style recolors it to destructive without restating geometry.
    boxShadow: {
      default: `var(${hooks.fieldShadow}, none)`,
      ':focus-visible': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
  },

  // Sizes
  sm: {
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.sm,
    ':focus-visible': {
      boxShadow: `0 0 0 1px ${String(colors.bgBase)}, 0 0 0 2px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
  },
  md: {
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
  },
  lg: {
    paddingBlock: spacing['2.5'],
    paddingInline: spacing['4'],
    fontSize: fontSize.md,
  },

  // With a prefix or suffix, the wrapper draws the field box and the adornments
  // sit in its flex row. The text then starts after the real adornment width,
  // and the input inside is a bare text area.
  group: {
    boxSizing: 'border-box',
    gap: spacing['2'],
    color: colors.fgMuted,
    backgroundColor: {
      default: colors.bgBase,
      ':has(:disabled)': colors.bgSubtle,
    },
    backgroundImage: `var(${hooks.fieldImage}, none)`,
    backdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    WebkitBackdropFilter: `var(${hooks.fieldBackdropFilter}, none)`,
    borderWidth: `var(${hooks.fieldBorderWidth}, 1px)`,
    borderStyle: 'solid',
    borderColor: {
      default: `var(${hooks.fieldBorderColor}, ${String(colors.border)})`,
      ':hover': colors.borderFocus,
      ':focus-within': colors.borderFocus,
      ':has([aria-invalid="true"])': colors.destructive,
    },
    borderRadius: radii.md,
    opacity: {
      default: 1,
      ':has(:disabled)': 0.5,
    },
    boxShadow: {
      default: `var(${hooks.fieldShadow}, none)`,
      ':has(:focus-visible)': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
    [hooks.fieldRing]: {
      default: null,
      ':has([aria-invalid="true"])': colors.destructive,
    },
  },
  groupSm: {
    fontSize: fontSize.sm,
    paddingInline: spacing['2.5'],
    boxShadow: {
      default: `var(${hooks.fieldShadow}, none)`,
      ':has(:focus-visible)': `0 0 0 1px ${String(colors.bgBase)}, 0 0 0 2px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
  },
  groupMd: {
    fontSize: fontSize.base,
    paddingInline: spacing['3'],
  },
  groupLg: {
    fontSize: fontSize.md,
    paddingInline: spacing['4'],
  },
  groupInput: {
    flex: 1,
    minWidth: 0,
    paddingInline: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
    borderRadius: 0,
    boxShadow: 'none',
    ':disabled': {
      opacity: 1,
      backgroundColor: 'transparent',
    },
    ':focus-visible': {
      boxShadow: 'none',
    },
  },

  adornment: {
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    pointerEvents: 'none',
    userSelect: 'none',
  },

  // Invalid state — red border, and a red focus ring via the ring-color hook.
  // Recoloring the hook (not the box-shadow) keeps the ring geometry defined
  // once in `base`/`sm` and works for every size without a per-size override.
  invalid: {
    borderColor: {
      default: colors.destructive,
      ':focus': colors.destructive,
      ':hover': colors.destructive,
    },
    [hooks.fieldRing]: colors.destructive,
  },
});
