import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { radii } from '@matix/tokens/radii.stylex';

export const avatarStyles = stylex.create({
  square: { borderRadius: radii.md },
  muted: { backgroundColor: colors.bgMuted, color: colors.fgBase },
});
