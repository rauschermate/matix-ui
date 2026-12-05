'use client';

import { Slider } from '@matixui/components/slider';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './slider.styles';

export function SliderDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW360, styles.inset)}>
      <Slider aria-label="Volume" defaultValue={50} />
    </div>
  );
}
export const SliderDefaultCode = `import { Slider } from '@matixui/components/slider';

<Slider aria-label="Volume" defaultValue={50} />`;

export function SliderRange() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW360, styles.inset)}>
      <Slider aria-label="Price range" defaultValue={[25, 75]} />
    </div>
  );
}
export const SliderRangeCode = `<Slider aria-label="Price range" defaultValue={[25, 75]} />`;
