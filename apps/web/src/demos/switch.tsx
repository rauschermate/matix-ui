'use client';

import { Switch } from '@matix/components/switch';

export function SwitchDefault() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          fontSize: 14,
          width: 280,
        }}
      >
        Airplane mode
        <Switch />
      </label>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          fontSize: 14,
          width: 280,
        }}
      >
        Dark mode
        <Switch defaultChecked />
      </label>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          fontSize: 14,
          width: 280,
          color: 'var(--fg-muted)',
        }}
      >
        Disabled
        <Switch disabled />
      </label>
    </div>
  );
}
export const SwitchDefaultCode = `import { Switch } from '@matix/components/switch';

<label>
  Airplane mode
  <Switch />
</label>
<label>
  Dark mode
  <Switch defaultChecked />
</label>`;
