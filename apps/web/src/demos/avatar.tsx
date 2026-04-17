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
        src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
        alt="Mate Rauscher"
        fallback="MR"
      />
      <Avatar
        size="lg"
        src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
        alt="Mate Rauscher"
        fallback="MR"
      />
    </div>
  );
}
export const AvatarSizesCode = `import { Avatar } from '@matix/components/avatar';

<Avatar size="sm" src="..." alt="Mate Rauscher" fallback="MR" />
<Avatar size="md" src="..." alt="Mate Rauscher" fallback="MR" />
<Avatar size="lg" src="..." alt="Mate Rauscher" fallback="MR" />`;
