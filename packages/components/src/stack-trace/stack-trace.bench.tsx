import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { StackTrace } from './stack-trace';
import { parseStack } from './parse-stack';

const trace = [
  "TypeError: Cannot read properties of undefined (reading 'map')",
  '    at renderList (/app/src/list.tsx:12:19)',
  '    at async loadPage (file:///app/src/page.ts:40:3)',
  ...Array.from(
    { length: 20 },
    (_, i) => `    at fn${i} (/app/node_modules/react-dom/cjs/react-dom.js:${i}:2)`,
  ),
  '    at node:internal/main/run_main_module:28:49',
].join('\n');

describe('StackTrace benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('parse a stack of 23 frames', () => {
        parseStack(trace);
      }),
      bench('render an open stack trace to HTML', () => {
        renderToStaticMarkup(
          <StackTrace.Root trace={trace} onFilePathClick={() => {}} defaultOpen>
            <StackTrace.Trigger />
            <StackTrace.CopyButton />
            <StackTrace.Content />
          </StackTrace.Root>,
        );
      }),
    );
  });
});
