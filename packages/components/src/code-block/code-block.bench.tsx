import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { CodeBlock } from './code-block';

const code = Array.from({ length: 50 }, (_, i) => `const value${i} = compute(${i});`).join('\n');

describe('CodeBlock SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders CodeBlock with a 50-line string', () => {
        renderToString(
          <CodeBlock.Root>
            <CodeBlock.Content>{code}</CodeBlock.Content>
          </CodeBlock.Root>,
        );
      }),
      bench('renders CodeBlock with header, copy, and line numbers', () => {
        renderToString(
          <CodeBlock.Root>
            <CodeBlock.Header>
              <CodeBlock.Title>compute.ts</CodeBlock.Title>
              <CodeBlock.Actions>
                <CodeBlock.CopyButton />
              </CodeBlock.Actions>
            </CodeBlock.Header>
            <CodeBlock.Content lineNumbers>{code}</CodeBlock.Content>
          </CodeBlock.Root>,
        );
      }),
      bench('renders a CodeBlock diff', () => {
        renderToString(
          <CodeBlock.Root>
            <CodeBlock.Content>
              <CodeBlock.Line>{'function sum(a, b) {'}</CodeBlock.Line>
              <CodeBlock.Line variant="removed">{'  return a - b;'}</CodeBlock.Line>
              <CodeBlock.Line variant="added">{'  return a + b;'}</CodeBlock.Line>
              <CodeBlock.Line>{'}'}</CodeBlock.Line>
            </CodeBlock.Content>
          </CodeBlock.Root>,
        );
      }),
    );
  });
});
