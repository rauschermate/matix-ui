import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Code } from './code';

describe('Code SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders inline Code', () => {
        renderToString(<Code>useState</Code>);
      }),
      bench('renders Code.Block', () => {
        renderToString(<Code.Block>{`function hello() {\n  console.log('world');\n}`}</Code.Block>);
      }),
      bench('renders 20 inline Code elements', () => {
        renderToString(
          <>
            {Array.from({ length: 20 }, (_, i) => (
              <Code key={i}>token_{i}</Code>
            ))}
          </>,
        );
      }),
    );
  });
});
