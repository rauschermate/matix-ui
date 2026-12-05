'use client';

import { Toggle } from '@matixui/components/toggle';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function ToggleDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2)}>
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
export const ToggleDefaultCode = `import { Toggle } from '@matixui/components/toggle';

<Toggle aria-label="Toggle bold">B</Toggle>
<Toggle aria-label="Toggle italic"><em>I</em></Toggle>
<Toggle aria-label="Toggle underline"><u>U</u></Toggle>`;
