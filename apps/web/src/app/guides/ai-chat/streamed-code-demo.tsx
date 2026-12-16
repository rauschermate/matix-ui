'use client';

import { useEffect, useState } from 'react';
import * as stylex from '@stylexjs/stylex';
import { Button } from '@matixui/components/button';
import { CodeBlock } from '@matixui/components/code-block';
import { styles } from './streamed-code-demo.styles';

// Pre-tokenize the fixed reply with the same color classes as the docs.
type Token = string | [className: string, text: string];

const lines: Token[][] = [
  [
    ['tok-kw', 'import'],
    ' { useEffect, useState } ',
    ['tok-kw', 'from'],
    ' ',
    ['tok-str', "'react'"],
    ';',
  ],
  [],
  [
    ['tok-kw', 'export function'],
    ' useDebouncedValue<',
    ['tok-type', 'T'],
    '>(value: ',
    ['tok-type', 'T'],
    ', delay = ',
    ['tok-num', '300'],
    ') {',
  ],
  ['  ', ['tok-kw', 'const'], ' [debounced, setDebounced] = useState(value);'],
  [],
  ['  useEffect(() => {'],
  ['    ', ['tok-com', '// Wait until the value stops changing.']],
  ['    ', ['tok-kw', 'const'], ' timer = setTimeout(() => setDebounced(value), delay);'],
  ['    ', ['tok-kw', 'return'], ' () => clearTimeout(timer);'],
  ['  }, [value, delay]);'],
  [],
  ['  ', ['tok-kw', 'return'], ' debounced;'],
  ['}'],
];

function tokenText(token: Token) {
  return typeof token === 'string' ? token : token[1];
}

const reply = lines.map((line) => line.map(tokenText).join('')).join('\n');

function visibleLines(shown: number) {
  let remaining = shown;
  return lines.map((line, i) => {
    if (remaining < 0) return null;
    const children = line.map((token, j) => {
      if (remaining <= 0) return null;
      const text = tokenText(token).slice(0, remaining);
      remaining -= text.length;
      return typeof token === 'string' ? (
        text
      ) : (
        <span key={j} className={token[0]}>
          {text}
        </span>
      );
    });
    remaining--; // Newline
    return <CodeBlock.Line key={i}>{children}</CodeBlock.Line>;
  });
}

const STEP = 3;
const TICK = 24;

export function StreamedCodeDemo() {
  // null: no stream yet, so the block shows the full code with no highlighter.
  const [shown, setShown] = useState<number | null>(null);
  const streaming = shown !== null && shown < reply.length;

  useEffect(() => {
    if (shown === null || !streaming) return;
    const timer = setTimeout(() => setShown(Math.min(reply.length, shown + STEP)), TICK);
    return () => clearTimeout(timer);
  }, [shown, streaming]);

  return (
    <div {...stylex.props(styles.demo)}>
      <Button
        variant="outline"
        size="sm"
        sx={styles.button}
        disabled={streaming}
        onClick={() => setShown(0)}
      >
        {shown === null ? 'Stream the reply' : 'Stream again'}
      </Button>
      <CodeBlock.Root>
        <CodeBlock.Header>
          <CodeBlock.Title>tsx</CodeBlock.Title>
          <CodeBlock.Actions>
            <CodeBlock.CopyButton />
          </CodeBlock.Actions>
        </CodeBlock.Header>
        <CodeBlock.Content>{shown === null ? reply : visibleLines(shown)}</CodeBlock.Content>
      </CodeBlock.Root>
    </div>
  );
}
