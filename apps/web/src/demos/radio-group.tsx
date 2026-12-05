'use client';

import { RadioGroup, RadioItem } from '@matixui/components/radio-group';

export function RadioGroupDefault() {
  return (
    <RadioGroup aria-label="Density" defaultValue="comfortable">
      <RadioItem value="default" label="Default" />
      <RadioItem value="comfortable" label="Comfortable" />
      <RadioItem value="compact" label="Compact" />
    </RadioGroup>
  );
}
export const RadioGroupDefaultCode = `import { RadioGroup, RadioItem } from '@matixui/components/radio-group';

<RadioGroup aria-label="Density" defaultValue="comfortable">
  <RadioItem value="default" label="Default" />
  <RadioItem value="comfortable" label="Comfortable" />
  <RadioItem value="compact" label="Compact" />
</RadioGroup>`;
