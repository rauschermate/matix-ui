'use client';

import { RadioGroup, RadioItem } from '@matix/components/radio-group';

export function RadioGroupDefault() {
  return (
    <RadioGroup defaultValue="comfortable">
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        <RadioItem value="default" /> Default
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        <RadioItem value="comfortable" /> Comfortable
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        <RadioItem value="compact" /> Compact
      </label>
    </RadioGroup>
  );
}
export const RadioGroupDefaultCode = `import { RadioGroup, RadioItem } from '@matix/components/radio-group';

<RadioGroup defaultValue="comfortable">
  <label><RadioItem value="default" /> Default</label>
  <label><RadioItem value="comfortable" /> Comfortable</label>
  <label><RadioItem value="compact" /> Compact</label>
</RadioGroup>`;
