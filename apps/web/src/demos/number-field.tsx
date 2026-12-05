'use client';

import { NumberField } from '@matixui/components/number-field';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function NumberFieldDefault() {
  return (
    <div {...stylex.props(layout.w140)}>
      <NumberField aria-label="Quantity" defaultValue={5} min={0} max={100} />
    </div>
  );
}
export const NumberFieldDefaultCode = `import { NumberField } from '@matixui/components/number-field';

<NumberField aria-label="Quantity" defaultValue={5} min={0} max={100} />`;
