'use client';

import { Code } from '@matix/components/code';

export function CodeDefault() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p style={{ fontSize: 14 }}>
        Install the package with <Code>bun add @matix/components</Code>
      </p>
      <p style={{ fontSize: 14 }}>
        Use the <Code>variant</Code> prop to change the style.
      </p>
    </div>
  );
}
export const CodeDefaultCode = `import { Code } from '@matix/components/code';

<p>Install with <Code>bun add @matix/components</Code></p>`;
