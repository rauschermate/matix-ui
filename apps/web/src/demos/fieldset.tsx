'use client';

import * as stylex from '@stylexjs/stylex';
import { Checkbox } from '@matixui/components/checkbox';
import { Fieldset } from '@matixui/components/fieldset';
import { RadioGroup } from '@matixui/components/radio-group';
import { layout } from './layout.styles';

const plans = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  { value: 'team', label: 'Team' },
];

export function FieldsetDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW360)}>
      <Fieldset legend="Plan" description="You can change the plan later.">
        <RadioGroup name="plan" defaultValue="pro" options={plans} />
      </Fieldset>
    </div>
  );
}
export const FieldsetDefaultCode = `import { Fieldset } from '@matixui/components/fieldset';
import { RadioGroup } from '@matixui/components/radio-group';

<Fieldset legend="Plan" description="You can change the plan later.">
  <RadioGroup name="plan" defaultValue="pro" options={plans} />
</Fieldset>`;

export function FieldsetCheckboxes() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW360)}>
      <Fieldset legend="Notifications" error="Choose at least one channel.">
        <Checkbox name="email" label="Email" />
        <Checkbox name="sms" label="SMS" />
        <Checkbox name="push" label="Push" />
      </Fieldset>
    </div>
  );
}
export const FieldsetCheckboxesCode = `<Fieldset legend="Notifications" error="Choose at least one channel.">
  <Checkbox name="email" label="Email" />
  <Checkbox name="sms" label="SMS" />
  <Checkbox name="push" label="Push" />
</Fieldset>`;
