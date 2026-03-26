import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/index.stylex';
import { spacing, radii, fontSize, fontFamily, fontWeight } from '@matix/tokens/index.stylex';

export const styles = stylex.create({
  // Inline code
  inline: {
    display: 'inline',
    fontFamily: fontFamily.mono,
    fontSize: '0.875em', // relative to parent — scales with surrounding text
    fontWeight: fontWeight.normal,
    color: colors.fgSubtle,
    backgroundColor: colors.bgSubtle,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingBlock: '1px',
    paddingInline: spacing['1'],
    wordBreak: 'break-all',
  },

  // Block code (pre > code)
  block: {
    display: 'block',
    fontFamily: fontFamily.mono,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.normal,
    color: colors.fgBase,
    lineHeight: '1.6',
    wordBreak: 'break-all',
    whiteSpace: 'pre-wrap',
  },

  // Pre wrapper for block code
  pre: {
    display: 'block',
    backgroundColor: colors.bgSubtle,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing['4'],
    overflowX: 'auto',
    margin: 0,
  },
});
