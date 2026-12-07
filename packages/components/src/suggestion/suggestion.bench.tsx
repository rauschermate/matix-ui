import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Suggestion } from './suggestion';

const prompts = Array.from({ length: 12 }, (_, i) => `Suggested prompt number ${i + 1}`);

describe('Suggestion SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders a row of 12 suggestions', () => {
        renderToString(
          <Suggestion.Root>
            {prompts.map((text) => (
              <Suggestion.Item key={text}>{text}</Suggestion.Item>
            ))}
          </Suggestion.Root>,
        );
      }),
      bench('renders 12 wrapped suggestions', () => {
        renderToString(
          <Suggestion.Root wrap>
            {prompts.map((text) => (
              <Suggestion.Item key={text}>{text}</Suggestion.Item>
            ))}
          </Suggestion.Root>,
        );
      }),
    );
  });
});
