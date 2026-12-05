import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  base: {
    flexShrink: 0,
    // `<hr>` UA styles often add 1px borders on block axis — looks ~2px tall. Reset explicitly.
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderWidth: 0,
    margin: 0,
    padding: 0,
    boxSizing: 'border-box',
    overflow: 'hidden',
  },
  /** Purely visual dividers — lighter border token. */
  decorative: {
    backgroundColor: colors.borderSubtle,
  },
  /** Announced to assistive tech — standard border contrast for structure. */
  semantic: {
    backgroundColor: colors.border,
  },
  horizontal: {
    height: '1px',
    width: '100%',
    display: 'block',
  },
  vertical: {
    width: '1px',
    height: '100%',
    display: 'inline-block',
    alignSelf: 'stretch',
  },
  // Spacing variants — margin along the separator's perpendicular axis
  none: {},
  sm: {},
  md: {},
  lg: {},
  xl: {},
  'horizontal-none': {},
  'horizontal-sm': {
    marginBlock: spacing['1.5'],
  },
  'horizontal-md': {
    marginBlock: spacing['3'],
  },
  'horizontal-lg': {
    marginBlock: spacing['5'],
  },
  'horizontal-xl': {
    marginBlock: spacing['8'],
  },
  'vertical-none': {},
  'vertical-sm': {
    marginInline: spacing['1.5'],
  },
  'vertical-md': {
    marginInline: spacing['3'],
  },
  'vertical-lg': {
    marginInline: spacing['5'],
  },
  'vertical-xl': {
    marginInline: spacing['8'],
  },
});
