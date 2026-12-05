'use client';

import { Avatar } from '@matixui/components/avatar';
import { avatarStyles } from './avatar.styles';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function AvatarDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.gap3, layout.items_center)}>
      <Avatar
        src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
        alt="Mate Rauscher"
        fallback="MR"
      />
      <Avatar fallback="JD" />
      <Avatar fallback="MX" />
    </div>
  );
}
export const AvatarDefaultCode = `import { Avatar } from '@matixui/components/avatar';

<Avatar
  src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
  alt="Mate Rauscher"
  fallback="MR"
/>
<Avatar fallback="JD" />`;

export function AvatarSizes() {
  return (
    <div {...stylex.props(layout.flex, layout.gap3, layout.items_center)}>
      <Avatar
        size="sm"
        src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
        alt="Mate Rauscher"
        fallback="MR"
      />
      <Avatar
        size="md"
        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop"
        alt="Alex Kim"
        fallback="AK"
      />
      <Avatar
        size="lg"
        src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop"
        alt="Maya Patel"
        fallback="MP"
      />
    </div>
  );
}
export const AvatarSizesCode = `import { Avatar } from '@matixui/components/avatar';

<Avatar size="sm" src="..." alt="Mate Rauscher" fallback="MR" />
<Avatar size="md" src="..." alt="Alex Kim" fallback="AK" />
<Avatar size="lg" src="..." alt="Maya Patel" fallback="MP" />`;

export function AvatarCustomFallback() {
  return (
    <div {...stylex.props(layout.flex, layout.gap3, layout.items_center)}>
      <Avatar fallback="JD" fallbackSx={avatarStyles.muted} />
      <Avatar fallback="MX" sx={avatarStyles.square} fallbackSx={avatarStyles.muted} />
    </div>
  );
}
export const AvatarCustomFallbackCode = `import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

const styles = stylex.create({
  square: { borderRadius: radii.md },
  muted: { backgroundColor: colors.bgMuted, color: colors.fgBase },
});

<Avatar fallback="JD" fallbackSx={styles.muted} />
<Avatar fallback="MX" sx={styles.square} fallbackSx={styles.muted} />`;
