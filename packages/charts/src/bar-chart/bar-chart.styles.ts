import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

// The hover highlight sits behind the marks and reads as a soft column
// wash, not a selection outline, so it borrows the recessive bgSubtle
// token rather than a chart series color.
export const styles = stylex.create({
  hoverColumn: {
    fill: colors.bgSubtle,
    opacity: 0.6,
  },
});
