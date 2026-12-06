export const FieldsetDefaultCode = `import { Fieldset } from '@matixui/components/fieldset';
import { RadioGroup } from '@matixui/components/radio-group';

<Fieldset legend="Plan" description="You can change the plan later.">
  <RadioGroup name="plan" defaultValue="pro" options={plans} />
</Fieldset>`;

export const FieldsetCheckboxesCode = `<Fieldset legend="Notifications" error="Choose at least one channel.">
  <Checkbox name="email" label="Email" />
  <Checkbox name="sms" label="SMS" />
  <Checkbox name="push" label="Push" />
</Fieldset>`;
