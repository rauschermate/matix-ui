'use client';

import { Textarea } from '@matix/components/textarea';

export function TextareaDefault() {
  return (
    <div style={{ width: '100%', maxWidth: 400 }}>
      <Textarea placeholder="Type your message here..." />
    </div>
  );
}
export const TextareaDefaultCode = `import { Textarea } from '@matix/components/textarea';

<Textarea placeholder="Type your message here..." />`;
