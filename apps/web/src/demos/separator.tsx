'use client';

import { Separator } from '@matix/components/separator';

export function SeparatorDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 400 }}>
      <div style={{ fontSize: 14 }}>
        <p style={{ marginBottom: 12 }}>Content above</p>
        <Separator />
        <p style={{ marginTop: 12 }}>Content below</p>
      </div>
    </div>
  );
}
export const SeparatorDefaultCode = `import { Separator } from '@matix/components/separator';

<p>Content above</p>
<Separator />
<p>Content below</p>`;
