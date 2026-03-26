'use client';

import { Progress } from '@matix/components/progress';

export function ProgressDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 400 }}>
      <Progress value={60} />
    </div>
  );
}
export const ProgressDefaultCode = `import { Progress } from '@matix/components/progress';

<Progress value={60} />`;

export function ProgressSizes() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', maxWidth: 400 }}>
      <Progress value={30} />
      <Progress value={60} />
      <Progress value={90} />
    </div>
  );
}
export const ProgressSizesCode = `<Progress value={30} />
<Progress value={60} />
<Progress value={90} />`;
