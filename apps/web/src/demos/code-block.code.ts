export const CodeBlockDefaultCode = `import { CodeBlock } from '@matixui/components/code-block';

<CodeBlock.Root>
  <CodeBlock.Content>{code}</CodeBlock.Content>
</CodeBlock.Root>`;

export const CodeBlockHeaderCode = `<CodeBlock.Root>
  <CodeBlock.Header>
    <CodeBlock.Title>get-user.ts</CodeBlock.Title>
    <CodeBlock.Actions>
      <CodeBlock.CopyButton />
    </CodeBlock.Actions>
  </CodeBlock.Header>
  <CodeBlock.Content aria-label="get-user.ts">{code}</CodeBlock.Content>
</CodeBlock.Root>`;

export const CodeBlockLineNumbersCode = `<CodeBlock.Root>
  <CodeBlock.Content lineNumbers startLine={12}>
    {code}
  </CodeBlock.Content>
</CodeBlock.Root>`;

export const CodeBlockWrapCode = `<CodeBlock.Root>
  <CodeBlock.Content>{command}</CodeBlock.Content>
</CodeBlock.Root>

<CodeBlock.Root>
  <CodeBlock.Content wrap>{command}</CodeBlock.Content>
</CodeBlock.Root>`;

export const CodeBlockDiffCode = `<CodeBlock.Root>
  <CodeBlock.Header>
    <CodeBlock.Title>get-user.ts</CodeBlock.Title>
  </CodeBlock.Header>
  <CodeBlock.Content lineNumbers>
    <CodeBlock.Line>{'async function getUser(id: string) {'}</CodeBlock.Line>
    <CodeBlock.Line variant="removed">{'  const res = await fetch(\`/users/\${id}\`);'}</CodeBlock.Line>
    <CodeBlock.Line variant="added">{'  const res = await fetch(\`/api/users/\${id}\`);'}</CodeBlock.Line>
    <CodeBlock.Line variant="added">{"  if (!res.ok) throw new Error('Request failed');"}</CodeBlock.Line>
    <CodeBlock.Line>{'  return res.json();'}</CodeBlock.Line>
    <CodeBlock.Line>{'}'}</CodeBlock.Line>
  </CodeBlock.Content>
</CodeBlock.Root>`;

export const CodeBlockHighlightCode = `<CodeBlock.Root>
  <CodeBlock.Content lineNumbers>
    {code.split('\\n').map((line, i) => (
      <CodeBlock.Line key={i} variant={i === 2 ? 'highlighted' : undefined}>
        {line}
      </CodeBlock.Line>
    ))}
  </CodeBlock.Content>
</CodeBlock.Root>`;

export const CodeBlockMaxHeightCode = `<CodeBlock.Root>
  <CodeBlock.Header>
    <CodeBlock.Title>build.log</CodeBlock.Title>
    <CodeBlock.Actions>
      <CodeBlock.CopyButton />
    </CodeBlock.Actions>
  </CodeBlock.Header>
  <CodeBlock.Content aria-label="build.log" lineNumbers maxHeight={200}>
    {log}
  </CodeBlock.Content>
</CodeBlock.Root>`;

export const CodeBlockSmallCode = `<CodeBlock.Root size="sm">
  <CodeBlock.Header>
    <CodeBlock.Title>Terminal</CodeBlock.Title>
    <CodeBlock.Actions>
      <CodeBlock.CopyButton />
    </CodeBlock.Actions>
  </CodeBlock.Header>
  <CodeBlock.Content aria-label="Terminal">{'bun add @matixui/components'}</CodeBlock.Content>
</CodeBlock.Root>`;
