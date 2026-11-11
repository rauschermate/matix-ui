'use client';

import { Input } from '@matix/components/input';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function InputDefault() {
  return <Input placeholder="Enter your email..." type="email" />;
}
export const InputDefaultCode = `import { Input } from '@matix/components/input';

<Input placeholder="Enter your email..." type="email" />`;

export function InputSizes() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap2, layout.maxW320, layout.wFull)}>
      <Input size="sm" placeholder="Small" />
      <Input size="md" placeholder="Medium (default)" />
      <Input size="lg" placeholder="Large" />
    </div>
  );
}
export const InputSizesCode = `<Input size="sm" placeholder="Small" />
<Input size="md" placeholder="Medium (default)" />
<Input size="lg" placeholder="Large" />`;

export function InputAdornments() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap2, layout.maxW320, layout.wFull)}>
      <Input prefix={<span>$</span>} suffix={<span>USD</span>} placeholder="0.00" />
      <Input prefix="northwind.app/" placeholder="workspace" aria-label="Workspace URL" />
    </div>
  );
}
export const InputAdornmentsCode = `<Input prefix={<span>$</span>} suffix={<span>USD</span>} placeholder="0.00" />
<Input prefix="northwind.app/" placeholder="workspace" aria-label="Workspace URL" />`;

export function InputDisabled() {
  return (
    <div {...stylex.props(layout.maxW320)}>
      <Input disabled placeholder="Disabled input" />
    </div>
  );
}
export const InputDisabledCode = `<Input disabled placeholder="Disabled input" />`;
