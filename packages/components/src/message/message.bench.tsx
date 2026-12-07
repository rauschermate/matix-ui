import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Message } from './message';

const Icon = () => <svg aria-hidden="true" />;

describe('Message SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a user turn and an assistant turn to HTML', () => {
        renderToStaticMarkup(
          <>
            <Message.Root from="user">
              <Message.Content>What does a 503 status code mean?</Message.Content>
            </Message.Root>
            <Message.Root from="assistant">
              <Message.Avatar fallback="AI" />
              <Message.Content>
                <p>
                  A <code>503</code> response means the server cannot handle the request now.
                </p>
                <ul>
                  <li>Try again later.</li>
                  <li>Read the Retry-After header.</li>
                </ul>
              </Message.Content>
            </Message.Root>
          </>,
        );
      }),
      bench('render a turn with actions to HTML', () => {
        renderToStaticMarkup(
          <Message.Root from="assistant">
            <Message.Content>
              <p>Paris is the capital of France.</p>
            </Message.Content>
            <Message.Footer>
              <Message.Actions reveal="hover">
                <Message.CopyAction value="Paris is the capital of France." />
                <Message.Action label="Retry">
                  <Icon />
                </Message.Action>
                <Message.Action label="Good response" defaultPressed={false}>
                  <Icon />
                </Message.Action>
                <Message.Action label="Bad response" defaultPressed={false}>
                  <Icon />
                </Message.Action>
              </Message.Actions>
              <span>12:04</span>
            </Message.Footer>
          </Message.Root>,
        );
      }),
    );
  });
});
