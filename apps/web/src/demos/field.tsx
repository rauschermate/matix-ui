'use client';

import { Field } from '@matixui/components/field';
import { Input } from '@matixui/components/input';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function FieldDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW360)}>
      <Field label="Email" description="We'll never share your email.">
        <Input type="email" placeholder="you@example.com" />
      </Field>
    </div>
  );
}
export const FieldDefaultCode = `import { Field } from '@matixui/components/field';
import { Input } from '@matixui/components/input';

<Field label="Email" description="We'll never share your email.">
  <Input type="email" placeholder="you@example.com" />
</Field>`;

export function FieldWithError() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW360)}>
      <Field label="Email" error="Please enter a valid email address.">
        <Input type="email" placeholder="you@example.com" />
      </Field>
    </div>
  );
}
export const FieldWithErrorCode = `<Field label="Email" error="Please enter a valid email address.">
  <Input type="email" placeholder="you@example.com" />
</Field>`;
