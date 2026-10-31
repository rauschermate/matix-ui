'use client';

import { Switch } from '@matix/components/switch';

export function SwitchDefault() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Switch label="Airplane mode" />
      <Switch defaultChecked label="Dark mode" />
      <Switch disabled label="Disabled" />
    </div>
  );
}
export const SwitchDefaultCode = `import { Switch } from '@matix/components/switch';

<Switch label="Airplane mode" />
<Switch defaultChecked label="Dark mode" />
<Switch disabled label="Disabled" />`;
