'use client';

import { Spinner } from '@matix/components/spinner';

export function SpinnerDefault() {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Spinner />
    </div>
  );
}
export const SpinnerDefaultCode = `import { Spinner } from '@matix/components/spinner';

<Spinner />`;
