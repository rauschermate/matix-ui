'use client';

import { Avatar } from '@matix/components/avatar';

export function AvatarDefault() {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Avatar
        src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
        alt="Guillermo Rauch"
        fallback="GR"
      />
      <Avatar src="https://github.com/shadcn.png" alt="shadcn" fallback="SC" />
      <Avatar fallback="JD" />
      <Avatar fallback="MX" />
    </div>
  );
}

export function AvatarVariants() {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Avatar size="sm" fallback="SM" />
      <Avatar size="md" fallback="MD" />
      <Avatar size="lg" fallback="LG" />
    </div>
  );
}

export const AvatarDefaultCode = `import { Avatar } from '@matix/components/avatar';

<Avatar
  src="https://pbs.twimg.com/profile_images/1694183046755573760/UuZAiZXE_400x400.jpg"
  alt="Guillermo Rauch"
  fallback="GR"
/>
<Avatar fallback="JD" />`;

export const AvatarVariantsCode = `import { Avatar } from '@matix/components/avatar';

<Avatar size="sm" fallback="SM" />
<Avatar size="md" fallback="MD" />
<Avatar size="lg" fallback="LG" />`;
