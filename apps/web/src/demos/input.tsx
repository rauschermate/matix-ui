'use client';

import { Input } from '@matixui/components/input';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function InputDefault() {
  return <Input aria-label="Email" placeholder="Enter your email..." type="email" />;
}

export function InputSizes() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap2, layout.maxW320, layout.wFull)}>
      <Input size="sm" aria-label="Small" placeholder="Small" />
      <Input size="md" aria-label="Medium" placeholder="Medium (default)" />
      <Input size="lg" aria-label="Large" placeholder="Large" />
    </div>
  );
}

export function InputAdornments() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap2, layout.maxW320, layout.wFull)}>
      <Input
        aria-label="Amount"
        prefix={<span>$</span>}
        suffix={<span>USD</span>}
        placeholder="0.00"
      />
      <Input prefix="northwind.app/" placeholder="workspace" aria-label="Workspace URL" />
    </div>
  );
}

export function InputDisabled() {
  return (
    <div {...stylex.props(layout.maxW320)}>
      <Input disabled aria-label="Disabled input" placeholder="Disabled input" />
    </div>
  );
}
