'use client';

import { Kbd } from '@matix/components/kbd';

export function KbdDefault() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
      <Kbd>Ctrl</Kbd> + <Kbd>C</Kbd>
      <span style={{ margin: '0 8px', color: 'var(--fg-muted)' }}>to copy</span>
      <Kbd>Ctrl</Kbd> + <Kbd>V</Kbd>
      <span style={{ color: 'var(--fg-muted)' }}>to paste</span>
    </div>
  );
}
export const KbdDefaultCode = `import { Kbd } from '@matix/components/kbd';

<Kbd>Ctrl</Kbd> + <Kbd>C</Kbd> to copy
<Kbd>Ctrl</Kbd> + <Kbd>V</Kbd> to paste`;
