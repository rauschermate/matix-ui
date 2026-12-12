'use client';

import { useEffect, useState } from 'react';
import * as stylex from '@stylexjs/stylex';
import { Button } from '@matixui/components/button';
import { CodeBlock } from '@matixui/components/code-block';
import { HighlightedCode } from './highlighted-code';
import { styles } from './streamed-code-demo.styles';

const reply = `import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    // Wait until the value stops changing.
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`;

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
        <HighlightedCode
          code={shown === null ? reply : reply.slice(0, shown)}
          lang={shown === null ? undefined : 'tsx'}
        />
      </CodeBlock.Root>
    </div>
  );
}
