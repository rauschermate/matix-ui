'use client';

import { Avatar } from '@matix/components/avatar';

export function AvatarDefault() {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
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
export const AvatarDefaultCode = `import { Avatar } from '@matix/components/avatar';

<Avatar
  src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
  alt="Mate Rauscher"
  fallback="MR"
/>
<Avatar fallback="JD" />`;

export function AvatarSizes() {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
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
export const AvatarSizesCode = `import { Avatar } from '@matix/components/avatar';

<Avatar size="sm" src="..." alt="Mate Rauscher" fallback="MR" />
<Avatar size="md" src="..." alt="Alex Kim" fallback="AK" />
<Avatar size="lg" src="..." alt="Maya Patel" fallback="MP" />`;
