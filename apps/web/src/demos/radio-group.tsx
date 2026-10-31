'use client';

import { RadioGroup, RadioItem } from '@matix/components/radio-group';

export function RadioGroupDefault() {
  return (
    <RadioGroup defaultValue="comfortable">
      <RadioItem value="default" label="Default" />
      <RadioItem value="comfortable" label="Comfortable" />
      <RadioItem value="compact" label="Compact" />
    </RadioGroup>
  );
}
export const RadioGroupDefaultCode = `import { RadioGroup, RadioItem } from '@matix/components/radio-group';

<RadioGroup defaultValue="comfortable">
  <RadioItem value="default" label="Default" />
  <RadioItem value="comfortable" label="Comfortable" />
  <RadioItem value="compact" label="Compact" />
</RadioGroup>`;
