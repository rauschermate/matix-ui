import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Terminal } from './terminal';

const output = Array.from(
  { length: 200 },
  (_, i) => `\x1b[32m✓\x1b[0m test ${i} \x1b[2m(${i % 40}ms)\x1b[0m`,
).join('\n');

describe('Terminal SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed terminal to HTML', () => {
        renderToStaticMarkup(
          <Terminal.Root output={output} exitCode={0} defaultOpen={false}>
            <Terminal.Trigger>
              <Terminal.Title>bun test</Terminal.Title>
              <Terminal.Status />
            </Terminal.Trigger>
            <Terminal.Content />
          </Terminal.Root>,
        );
      }),
      bench('render a streaming terminal with 200 colored lines to HTML', () => {
        renderToStaticMarkup(
          <Terminal.Root output={output} streaming>
            <Terminal.Trigger>
              <Terminal.Title>bun test</Terminal.Title>
              <Terminal.Status />
            </Terminal.Trigger>
            <Terminal.Actions>
              <Terminal.CopyButton />
            </Terminal.Actions>
            <Terminal.Content />
          </Terminal.Root>,
        );
      }),
    );
  });
});
