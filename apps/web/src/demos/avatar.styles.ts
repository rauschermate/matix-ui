import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

export const avatarStyles = stylex.create({
  square: { borderRadius: radii.md },
  muted: { backgroundColor: colors.bgMuted, color: colors.fgBase },
});
