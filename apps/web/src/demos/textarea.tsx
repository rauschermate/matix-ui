'use client';

import { Textarea } from '@matix/components/textarea';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function TextareaDefault() {
  return (
    <div {...stylex.props(layout.wFull, layout.maxW400)}>
      <Textarea aria-label="Message" placeholder="Type your message here..." />
    </div>
  );
}
export const TextareaDefaultCode = `import { Textarea } from '@matix/components/textarea';

<Textarea aria-label="Message" placeholder="Type your message here..." />`;
