export const AvatarDefaultCode = `import { Avatar } from '@matixui/components/avatar';

<Avatar
  src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
  alt="Mate Rauscher"
  fallback="MR"
/>
<Avatar fallback="JD" />`;

export const AvatarSizesCode = `import { Avatar } from '@matixui/components/avatar';

<Avatar size="2xs" fallback="AK" />
<Avatar size="xs" fallback="AK" />
<Avatar size="sm" fallback="AK" />
<Avatar size="md" fallback="AK" />
<Avatar size="lg" fallback="AK" />`;

export const AvatarCustomFallbackCode = `import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

const styles = stylex.create({
  square: { borderRadius: radii.md },
  muted: { backgroundColor: colors.bgMuted, color: colors.fgBase },
});

<Avatar fallback="JD" fallbackSx={styles.muted} />
<Avatar fallback="MX" sx={styles.square} fallbackSx={styles.muted} />`;
