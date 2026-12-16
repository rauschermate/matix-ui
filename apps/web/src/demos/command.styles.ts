import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';
import { fontSize } from '@matixui/tokens/typography.stylex';
import { surface } from '@matixui/tokens/surface.stylex';

export const styles = stylex.create({
  panel: {
    width: '100%',
    maxWidth: '420px',
    overflow: 'hidden',
    backgroundColor: surface.bg,
    backgroundImage: surface.bg,
    borderWidth: surface.borderWidth,
    borderStyle: 'solid',
    borderColor: surface.borderColor,
    borderRadius: radii.lg,
    boxShadow: surface.shadow,
  },
  picker: {
    width: '240px',
    padding: '0px',
    overflow: 'hidden',
  },
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing['3'],
  },
  note: {
    fontSize: fontSize.sm,
    color: colors.fgMuted,
  },
});
