'use client';

import { Skeleton } from '@matix/components/skeleton';

export function SkeletonDefault() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: 300 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Skeleton variant="circular" width={40} height={40} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Skeleton width="60%" height={14} />
          <Skeleton width="40%" height={12} />
        </div>
      </div>
      <Skeleton width="100%" height={100} />
    </div>
  );
}
export const SkeletonDefaultCode = `import { Skeleton } from '@matix/components/skeleton';

<Skeleton variant="circular" width={40} height={40} />
<Skeleton width="60%" height={14} />
<Skeleton width="100%" height={100} />`;
