'use client';

import { Slider } from '@matix/components/slider';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { spacing } from '@matix/tokens/spacing.stylex';

const styles = stylex.create({
  inset: { paddingInline: spacing['2'] },
});

export function SliderDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW360, styles.inset)}>
      <Slider defaultValue={50} />
    </div>
  );
}
export const SliderDefaultCode = `import { Slider } from '@matix/components/slider';

<Slider defaultValue={50} />`;

export function SliderRange() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW360, styles.inset)}>
      <Slider defaultValue={[25, 75]} />
    </div>
  );
}
export const SliderRangeCode = `<Slider defaultValue={[25, 75]} />`;
