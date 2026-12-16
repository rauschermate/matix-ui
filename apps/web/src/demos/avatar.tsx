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

const SIZES = ['2xs', 'xs', 'sm', 'md', 'lg'] as const;

export function AvatarSizes() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap4, layout.items_center)}>
      <div {...stylex.props(layout.flex, layout.gap3, layout.items_center)}>
        {SIZES.map((size) => (
          <Avatar
            key={size}
            size={size}
            src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
            alt="Mate Rauscher"
            fallback="MR"
          />
        ))}
      </div>
      <div {...stylex.props(layout.flex, layout.gap3, layout.items_center)}>
        {SIZES.map((size) => (
          <Avatar key={size} size={size} fallback="AK" />
        ))}
      </div>
    </div>
  );
}

export function AvatarCustomFallback() {
  return (
    <div {...stylex.props(layout.flex, layout.gap3, layout.items_center)}>
      <Avatar fallback="JD" fallbackSx={avatarStyles.muted} />
      <Avatar fallback="MX" sx={avatarStyles.square} fallbackSx={avatarStyles.muted} />
    </div>
  );
}
