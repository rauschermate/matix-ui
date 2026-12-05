'use client';

import { Switch } from '@matixui/components/switch';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function SwitchDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap4)}>
      <Switch label="Airplane mode" />
      <Switch defaultChecked label="Dark mode" />
      <Switch disabled label="Disabled" />
    </div>
  );
}
export const SwitchDefaultCode = `import { Switch } from '@matixui/components/switch';

<Switch label="Airplane mode" />
<Switch defaultChecked label="Dark mode" />
<Switch disabled label="Disabled" />`;

export function SwitchDescription() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap4, layout.maxW360)}>
      <Switch
        defaultChecked
        label="Order updates"
        description="Get an email when an order ships or is delivered."
      />
      <Switch label="Weekly digest" description="A summary of sales, sent every Monday." />
    </div>
  );
}
export const SwitchDescriptionCode = `<Switch
  defaultChecked
  label="Order updates"
  description="Get an email when an order ships or is delivered."
/>
<Switch label="Weekly digest" description="A summary of sales, sent every Monday." />`;
