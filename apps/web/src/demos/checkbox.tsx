'use client';

import { Checkbox } from '@matix/components/checkbox';

export function CheckboxDefault() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        <Checkbox defaultChecked /> Accept terms and conditions
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        <Checkbox /> Send me marketing emails
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: 'var(--fg-muted)' }}>
        <Checkbox disabled /> Disabled option
      </label>
    </div>
  );
}
export const CheckboxDefaultCode = `import { Checkbox } from '@matix/components/checkbox';

<label>
  <Checkbox defaultChecked /> Accept terms and conditions
</label>
<label>
  <Checkbox /> Send me marketing emails
</label>
<label>
  <Checkbox disabled /> Disabled option
</label>`;
