import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing['2'],
  },
  label: { fontSize: 14, fontWeight: 500 },
  item: {
    paddingBlock: spacing['2'],
    paddingInline: spacing['3'],
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--border)',
    borderRadius: 6,
    fontSize: 13,
  },
  itemGap: { marginBottom: spacing['1'] },
  sectionTrigger: { width: '100%' },
  sectionList: { paddingTop: spacing['2'] },
});
