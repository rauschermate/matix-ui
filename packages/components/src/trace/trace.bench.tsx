import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Trace } from './trace';

describe('Trace SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a step list to HTML', () => {
        renderToStaticMarkup(
          <Trace.Root>
            <Trace.Line status="done">
              <Trace.Icon />
              <Trace.Title>Searched the web</Trace.Title>
            </Trace.Line>
            <Trace.Line status="running">
              <Trace.Icon />
              <Trace.Title>Reading 4 sources</Trace.Title>
            </Trace.Line>
            <Trace.Line status="pending">
              <Trace.Icon />
              <Trace.Title>Write the answer</Trace.Title>
            </Trace.Line>
          </Trace.Root>,
        );
      }),
      bench('render an open collapsible trace to HTML', () => {
        renderToStaticMarkup(
          <Trace.Root>
            <Trace.Collapsible defaultOpen>
              <Trace.Trigger status="done">
                <Trace.Icon />
                <Trace.Title>Researched in 2 steps</Trace.Title>
              </Trace.Trigger>
              <Trace.Content>
                <Trace.Line status="done">
                  <Trace.Icon />
                  <Trace.Title>Searched the web</Trace.Title>
                </Trace.Line>
                <Trace.Line status="error">
                  <Trace.Icon />
                  <Trace.Title>Fetch failed</Trace.Title>
                  <Trace.Description>The server returned 503.</Trace.Description>
                </Trace.Line>
              </Trace.Content>
            </Trace.Collapsible>
          </Trace.Root>,
        );
      }),
    );
  });
});
