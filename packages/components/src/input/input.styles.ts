import * as stylex from '@stylexjs/stylex';
import { hooks } from '@matixui/tokens/hooks.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

export const styles = stylex.create({
  wrapper: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    width: '100%',
  },

  // Without an adornment the wrapper leaves the layout, so a width or a flex style in
  // `sx` sizes the input in its row. The element stays, so an input that gains a
  // suffix while the user types keeps its focus.
  bareWrapper: { display: 'contents' },

  base: {
    display: 'block',
    width: '100%',
    fontFamily: 'inherit',
    fontWeight: fontWeight.normal,
    // Chrome keeps the line box of a text input at least as tall as the
    // font's normal line height, so only an explicit height is the same in
    // every font. The size styles use the same tokens that size Button.
    lineHeight: lineHeight.none,
    backgroundColor: `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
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
    outline: { default: 'none', ':focus-visible': '2px solid transparent' },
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
    height: `calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2 * var(${hooks.fieldBorderWidth}, 1px))`,
    paddingBlock: spacing['1.5'],
    paddingInline: spacing['2.5'],
    fontSize: fontSize.sm,
    ':focus-visible': {
      boxShadow: `0 0 0 1px ${String(colors.bgBase)}, 0 0 0 2px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
  },
  md: {
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2 * var(${hooks.fieldBorderWidth}, 1px))`,
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    fontSize: fontSize.base,
  },
  lg: {
    height: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2.5'])} + 2 * var(${hooks.fieldBorderWidth}, 1px))`,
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
      default: `var(${hooks.fieldBg}, ${String(colors.bgBase)})`,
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
    outline: { default: 'none', ':has(:focus-visible)': '2px solid transparent' },
    outlineOffset: '2px',
    boxShadow: {
      default: `var(${hooks.fieldShadow}, none)`,
      ':has(:focus-visible)': `0 0 0 2px ${String(colors.bgBase)}, 0 0 0 4px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
    // A literal name: the package build does not resolve `[hooks.fieldRing]` as a property.
    '--mtx-field-ring': {
      default: null,
      ':has([aria-invalid="true"])': colors.destructive,
    },
  },
  groupSm: {
    height: `calc(${String(fontSize.sm)} * ${String(lineHeight.none)} + 2 * ${String(spacing['1.5'])} + 2 * var(${hooks.fieldBorderWidth}, 1px))`,
    fontSize: fontSize.sm,
    paddingInline: spacing['2.5'],
    boxShadow: {
      default: `var(${hooks.fieldShadow}, none)`,
      ':has(:focus-visible)': `0 0 0 1px ${String(colors.bgBase)}, 0 0 0 2px var(${hooks.fieldRing}, ${String(colors.borderFocus)})`,
    },
  },
  groupMd: {
    height: `calc(${String(fontSize.base)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2'])} + 2 * var(${hooks.fieldBorderWidth}, 1px))`,
    fontSize: fontSize.base,
    paddingInline: spacing['3'],
  },
  groupLg: {
    height: `calc(${String(fontSize.md)} * ${String(lineHeight.none)} + 2 * ${String(spacing['2.5'])} + 2 * var(${hooks.fieldBorderWidth}, 1px))`,
    fontSize: fontSize.md,
    paddingInline: spacing['4'],
  },
  groupInput: {
    flex: 1,
    alignSelf: 'stretch',
    height: 'auto',
    minWidth: 0,
    paddingInline: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
    borderRadius: 0,
    boxShadow: 'none',
    // The group draws the ring, so the inner input must not draw a second one.
    outline: 'none',
    ':disabled': {
      opacity: 1,
      backgroundColor: 'transparent',
    },
    ':focus-visible': {
      boxShadow: 'none',
    },
  },

  // A long text adornment would otherwise take the whole row and crush the input.
  adornment: {
    display: 'flex',
    flexShrink: 0,
    maxWidth: '40%',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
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
    '--mtx-field-ring': colors.destructive,
  },
});
