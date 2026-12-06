export const FieldDefaultCode = `import { Field } from '@matixui/components/field';
import { Input } from '@matixui/components/input';

<Field label="Email" description="We'll never share your email.">
  <Input type="email" placeholder="you@example.com" />
</Field>`;

export const FieldWithErrorCode = `<Field label="Email" error="Please enter a valid email address.">
  <Input type="email" placeholder="you@example.com" />
</Field>`;
