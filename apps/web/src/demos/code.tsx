'use client';

import { Code } from '@matix/components/code';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const styles = stylex.create({
  text: { fontSize: 14 },
});

export function CodeDefault() {
  return (
    <div {...stylex.props(layout.flex, layout.col, layout.gap3)}>
      <p {...stylex.props(styles.text)}>
        Install the package with <Code>bun add @matix/components</Code>
      </p>
      <p {...stylex.props(styles.text)}>
        Use the <Code>variant</Code> prop to change the style.
      </p>
    </div>
  );
}
export const CodeDefaultCode = `import { Code } from '@matix/components/code';

<p>Install with <Code>bun add @matix/components</Code></p>`;
