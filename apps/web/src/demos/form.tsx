'use client';

import { Form } from '@matix/components/form';
import { Field } from '@matix/components/field';
import { Input } from '@matix/components/input';
import { Textarea } from '@matix/components/textarea';
import { Button } from '@matix/components/button';

export function FormDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 360 }}>
      <Form onSubmit={(e) => e.preventDefault()}>
        <Field label="Name" required>
          <Input name="name" placeholder="Jane Doe" required />
        </Field>
        <Field label="Email" description="We'll never share your email." required>
          <Input name="email" type="email" placeholder="jane@example.com" required />
        </Field>
        <Field label="Message">
          <Textarea name="message" placeholder="Tell us what's on your mind…" rows={3} />
        </Field>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button type="reset" variant="ghost">
            Reset
          </Button>
          <Button type="submit" variant="solid">
            Submit
          </Button>
        </div>
      </Form>
    </div>
  );
}
export const FormDefaultCode = `import { Form } from '@matix/components/form';
import { Field } from '@matix/components/field';
import { Input } from '@matix/components/input';
import { Textarea } from '@matix/components/textarea';
import { Button } from '@matix/components/button';

<Form onSubmit={(e) => e.preventDefault()}>
  <Field label="Name" required>
    <Input name="name" placeholder="Jane Doe" required />
  </Field>
  <Field label="Email" description="We'll never share your email." required>
    <Input name="email" type="email" placeholder="jane@example.com" required />
  </Field>
  <Field label="Message">
    <Textarea name="message" placeholder="Tell us what's on your mind…" rows={3} />
  </Field>
  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
    <Button type="reset" variant="ghost">Reset</Button>
    <Button type="submit" variant="solid">Submit</Button>
  </div>
</Form>`;
