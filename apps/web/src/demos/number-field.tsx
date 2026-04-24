'use client';

import { NumberField } from '@matix/components/number-field';

export function NumberFieldDefault() {
  return (
    <div style={{ width: 140 }}>
      <NumberField defaultValue={5} min={0} max={100} />
    </div>
  );
}
export const NumberFieldDefaultCode = `import { NumberField } from '@matix/components/number-field';

<NumberField defaultValue={5} min={0} max={100} />`;
