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

export function SwitchDescription() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 360 }}>
      <Switch
        defaultChecked
        label="Order updates"
        description="Get an email when an order ships or is delivered."
      />
      <Switch label="Weekly digest" description="A summary of sales, sent every Monday." />
    </div>
  );
}
export const SwitchDescriptionCode = `<Switch
  defaultChecked
  label="Order updates"
  description="Get an email when an order ships or is delivered."
/>
<Switch label="Weekly digest" description="A summary of sales, sent every Monday." />`;
