import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize, fontWeight, lineHeight } from '@matixui/tokens/typography.stylex';

// The root sets the mark from its control, and the label prints it, so a
// `required` control shows the asterisk with no `required` prop on Field.
// The default `none` stops a nested Field from inheriting the mark.
const REQUIRED_MARK = '--mtx-field-required-mark';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['1.5'],
    width: '100%',
    [REQUIRED_MARK]: {
      default: 'none',
      ':has(:required)': '" *"',
      ':has([aria-required="true"])': '" *"',
    },
  },

  label: {
    overflowWrap: 'anywhere',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.tight,
    color: colors.fgBase,
    '::after': {
      content: `var(${REQUIRED_MARK}, none)`,
      color: colors.destructive,
    },
  },

  labelRequired: {
    [REQUIRED_MARK]: '" *"',
  },

  description: {
    margin: 0,
    overflowWrap: 'anywhere',
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
    color: colors.fgMuted,
  },

  error: {
    overflowWrap: 'anywhere',
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
    color: colors.destructive,
    display: 'flex',
    alignItems: 'center',
    gap: spacing['1'],
  },
});
