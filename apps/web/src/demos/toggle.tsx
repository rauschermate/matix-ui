'use client';

import { Toggle } from '@matix/components/toggle';

export function ToggleDefault() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Toggle aria-label="Toggle bold">B</Toggle>
      <Toggle aria-label="Toggle italic">
        <em>I</em>
      </Toggle>
      <Toggle aria-label="Toggle underline">
        <u>U</u>
      </Toggle>
    </div>
  );
}
export const ToggleDefaultCode = `import { Toggle } from '@matix/components/toggle';

<Toggle aria-label="Toggle bold">B</Toggle>
<Toggle aria-label="Toggle italic"><em>I</em></Toggle>
<Toggle aria-label="Toggle underline"><u>U</u></Toggle>`;
