import * as stylex from '@stylexjs/stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

export const styles = stylex.create({
  text: { fontSize: 14 },
  above: { marginBottom: spacing['3'] },
  below: { marginTop: spacing['3'] },
});
