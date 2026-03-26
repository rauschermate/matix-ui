import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/index.stylex';

export const styles = stylex.create({
  base: {
    flexShrink: 0,
    backgroundColor: colors.border,
    border: 'none',
    margin: '0px',
    padding: '0px',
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
  decorative: {
    // No role changes needed — handled via HTML attributes
  },
});
