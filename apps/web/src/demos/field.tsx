'use client';

import { Field } from '@matix/components/field';
import { Input } from '@matix/components/input';

export function FieldDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 360 }}>
      <Field label="Email" description="We'll never share your email.">
        <Input type="email" placeholder="you@example.com" />
      </Field>
    </div>
  );
}
export const FieldDefaultCode = `import { Field } from '@matix/components/field';
import { Input } from '@matix/components/input';

<Field label="Email" description="We'll never share your email.">
  <Input type="email" placeholder="you@example.com" />
</Field>`;

export function FieldWithError() {
  return (
    <div style={{ width: '100%', maxWidth: 360 }}>
      <Field label="Email" error="Please enter a valid email address.">
        <Input type="email" placeholder="you@example.com" />
      </Field>
    </div>
  );
}
export const FieldWithErrorCode = `<Field label="Email" error="Please enter a valid email address.">
  <Input type="email" placeholder="you@example.com" />
</Field>`;
