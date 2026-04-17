'use client';

import { Avatar } from '@matix/components/avatar';

export function AvatarDefault() {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Avatar src="https://i.pravatar.cc/150?u=a" alt="User" />
      <Avatar src="https://i.pravatar.cc/150?u=b" alt="User" />
      <Avatar fallback="JD" />
      <Avatar fallback="MX" />
    </div>
  );
}
export const AvatarDefaultCode = `import { Avatar } from '@matix/components/avatar';

<Avatar src="https://i.pravatar.cc/150?u=a" alt="User" />
<Avatar fallback="JD" />`;
