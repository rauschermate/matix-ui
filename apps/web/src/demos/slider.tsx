'use client';

import { Slider } from '@matix/components/slider';

export function SliderDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 360, padding: '0 8px' }}>
      <Slider defaultValue={50} />
    </div>
  );
}
export const SliderDefaultCode = `import { Slider } from '@matix/components/slider';

<Slider defaultValue={50} />`;

export function SliderRange() {
  return (
    <div style={{ width: '100%', maxWidth: 360, padding: '0 8px' }}>
      <Slider defaultValue={[25, 75]} />
    </div>
  );
}
export const SliderRangeCode = `<Slider defaultValue={[25, 75]} />`;
