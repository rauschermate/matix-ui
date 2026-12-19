import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Subagent } from './subagent';

function Run({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <Subagent.Root status="done" defaultOpen={defaultOpen}>
      <Subagent.Trigger name="researcher" model="small-model" duration={12000} />
      <Subagent.Content>
        <Subagent.Instructions>Find three sources on tide tables in Lisbon.</Subagent.Instructions>
        <Subagent.Tools>
          <Subagent.Tool name="web_search" status="done" />
          <Subagent.Tool name="read_page" status="done" />
          <Subagent.Tool name="read_page" status="done" />
        </Subagent.Tools>
        <Subagent.Output output="Found 3 sources." />
      </Subagent.Content>
    </Subagent.Root>
  );
}

describe('Subagent SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a closed subagent to HTML', () => {
        renderToStaticMarkup(<Run />);
      }),
      bench('render an open subagent with tools and a result to HTML', () => {
        renderToStaticMarkup(<Run defaultOpen />);
      }),
    );
  });
});
