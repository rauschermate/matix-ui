'use client';

import { CodeBlock } from '@matixui/components/code-block';
import * as stylex from '@stylexjs/stylex';
import { styles } from './code-block.styles';

const fetchUser = `async function getUser(id: string) {
  const res = await fetch(\`/api/users/\${id}\`);
  if (!res.ok) throw new Error('Request failed');
  return res.json();
}`;

const longLine = `curl -X POST https://api.example.com/v1/projects/7f3c2a91-4b8e-4d6f-9a1c-2e5b8f0d7c34/deployments?environment=production&wait=true -H "Authorization: Bearer $TOKEN"`;

const manyLines = Array.from(
  { length: 40 },
  (_, i) => `log.info('step ${i + 1} of 40', { ok: true });`,
).join('\n');

export function CodeBlockDefault() {
  return (
    <CodeBlock.Root sx={styles.block}>
      <CodeBlock.Content>{fetchUser}</CodeBlock.Content>
    </CodeBlock.Root>
  );
}

export function CodeBlockHeader() {
  return (
    <CodeBlock.Root sx={styles.block}>
      <CodeBlock.Header>
        <CodeBlock.Title>get-user.ts</CodeBlock.Title>
        <CodeBlock.Actions>
          <CodeBlock.CopyButton />
        </CodeBlock.Actions>
      </CodeBlock.Header>
      <CodeBlock.Content aria-label="get-user.ts">{fetchUser}</CodeBlock.Content>
    </CodeBlock.Root>
  );
}

export function CodeBlockLineNumbers() {
  return (
    <CodeBlock.Root sx={styles.block}>
      <CodeBlock.Content lineNumbers startLine={12}>
        {fetchUser}
      </CodeBlock.Content>
    </CodeBlock.Root>
  );
}

export function CodeBlockWrap() {
  return (
    <div {...stylex.props(styles.stack)}>
      <CodeBlock.Root sx={styles.block}>
        <CodeBlock.Content>{longLine}</CodeBlock.Content>
      </CodeBlock.Root>
      <CodeBlock.Root sx={styles.block}>
        <CodeBlock.Content wrap>{longLine}</CodeBlock.Content>
      </CodeBlock.Root>
    </div>
  );
}

export function CodeBlockDiff() {
  return (
    <CodeBlock.Root sx={styles.block}>
      <CodeBlock.Header>
        <CodeBlock.Title>get-user.ts</CodeBlock.Title>
      </CodeBlock.Header>
      <CodeBlock.Content lineNumbers>
        <CodeBlock.Line>{'async function getUser(id: string) {'}</CodeBlock.Line>
        <CodeBlock.Line variant="removed">
          {'  const res = await fetch(`/users/${id}`);'}
        </CodeBlock.Line>
        <CodeBlock.Line variant="added">
          {'  const res = await fetch(`/api/users/${id}`);'}
        </CodeBlock.Line>
        <CodeBlock.Line variant="added">
          {"  if (!res.ok) throw new Error('Request failed');"}
        </CodeBlock.Line>
        <CodeBlock.Line>{'  return res.json();'}</CodeBlock.Line>
        <CodeBlock.Line>{'}'}</CodeBlock.Line>
      </CodeBlock.Content>
    </CodeBlock.Root>
  );
}

export function CodeBlockHighlight() {
  const lines = fetchUser.split('\n');
  return (
    <CodeBlock.Root sx={styles.block}>
      <CodeBlock.Content lineNumbers>
        {lines.map((line, i) => (
          <CodeBlock.Line key={i} variant={i === 2 ? 'highlighted' : undefined}>
            {line}
          </CodeBlock.Line>
        ))}
      </CodeBlock.Content>
    </CodeBlock.Root>
  );
}

export function CodeBlockMaxHeight() {
  return (
    <CodeBlock.Root sx={styles.block}>
      <CodeBlock.Header>
        <CodeBlock.Title>build.log</CodeBlock.Title>
        <CodeBlock.Actions>
          <CodeBlock.CopyButton />
        </CodeBlock.Actions>
      </CodeBlock.Header>
      <CodeBlock.Content aria-label="build.log" lineNumbers maxHeight={200}>
        {manyLines}
      </CodeBlock.Content>
    </CodeBlock.Root>
  );
}

export function CodeBlockSmall() {
  return (
    <CodeBlock.Root size="sm" sx={styles.block}>
      <CodeBlock.Header>
        <CodeBlock.Title>Terminal</CodeBlock.Title>
        <CodeBlock.Actions>
          <CodeBlock.CopyButton />
        </CodeBlock.Actions>
      </CodeBlock.Header>
      <CodeBlock.Content aria-label="Terminal">{'bun add @matixui/components'}</CodeBlock.Content>
    </CodeBlock.Root>
  );
}
