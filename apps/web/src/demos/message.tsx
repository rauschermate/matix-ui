'use client';

import { useState } from 'react';
import { RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Message } from '@matixui/components/message';
import { CodeBlock } from '@matixui/components/code-block';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const thread = [layout.flex, layout.col, layout.gap4, layout.wFull, layout.maxW600] as const;

const fetchUser = `async function getUser(id: string) {
  const res = await fetch(\`/api/users/\${id}\`);
  if (!res.ok) throw new Error('Request failed');
  return res.json();
}`;

export function MessageDefault() {
  return (
    <div {...stylex.props(thread)}>
      <Message.Root from="user">
        <Message.Content>What does a 503 status code mean?</Message.Content>
      </Message.Root>
      <Message.Root from="assistant">
        <Message.Content>
          <p>
            A <code>503 Service Unavailable</code> response means the server cannot handle the
            request right now. The server is often down for maintenance or has too much load.
          </p>
          <p>
            Try the request again later. If the response has a Retry-After header, wait that long
            first.
          </p>
        </Message.Content>
      </Message.Root>
    </div>
  );
}

export function MessageConversation() {
  return (
    <div {...stylex.props(thread)}>
      <Message.Root from="user">
        <Message.Content>Can you name a good word for a fast, small boat?</Message.Content>
      </Message.Root>
      <Message.Root from="assistant">
        <Message.Content>
          <p>
            A few options: <strong>skiff</strong>, <strong>dinghy</strong>, or{' '}
            <strong>launch</strong>.
          </p>
        </Message.Content>
      </Message.Root>
      <Message.Root from="user">
        <Message.Content>Which one is the fastest?</Message.Content>
      </Message.Root>
      <Message.Root from="assistant">
        <Message.Content>
          <p>
            A launch is usually the fastest of the three. It has an engine, and a skiff or a dinghy
            often has oars or a sail.
          </p>
        </Message.Content>
      </Message.Root>
    </div>
  );
}

export function MessageProse() {
  return (
    <div {...stylex.props(thread)}>
      <Message.Root from="assistant">
        <Message.Content>
          <h2>Fetch a user</h2>
          <p>
            The function below calls <code>/api/users/:id</code> and returns the parsed body. It
            throws when the response is not <code>ok</code>.
          </p>
          <CodeBlock.Root>
            <CodeBlock.Header>
              <CodeBlock.Title>get-user.ts</CodeBlock.Title>
              <CodeBlock.Actions>
                <CodeBlock.CopyButton />
              </CodeBlock.Actions>
            </CodeBlock.Header>
            <CodeBlock.Content aria-label="get-user.ts">{fetchUser}</CodeBlock.Content>
          </CodeBlock.Root>
          <h3>Status codes</h3>
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Meaning</th>
                <th>What to do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>404</code>
                </td>
                <td>Not found</td>
                <td>Check the id</td>
              </tr>
              <tr>
                <td>
                  <code>429</code>
                </td>
                <td>Too many requests</td>
                <td>Wait, then send the request again</td>
              </tr>
              <tr>
                <td>
                  <code>503</code>
                </td>
                <td>Service unavailable</td>
                <td>Read the Retry-After header</td>
              </tr>
            </tbody>
          </table>
          <h3>Next steps</h3>
          <ol>
            <li>Add a timeout to the request.</li>
            <li>
              Cache the result for a short time, for example with{' '}
              <a href="https://developer.mozilla.org/docs/Web/HTTP/Caching">HTTP caching</a>.
            </li>
            <li>Log each failure with the user id.</li>
          </ol>
          <blockquote>
            <p>A retry without a limit can make an outage worse.</p>
          </blockquote>
        </Message.Content>
      </Message.Root>
    </div>
  );
}

const answer = 'Paris is the capital of France. It is also the largest city in the country.';

export function MessageActionsDemo() {
  const [rating, setRating] = useState<'up' | 'down' | null>(null);
  return (
    <div {...stylex.props(thread)}>
      <Message.Root from="assistant">
        <Message.Content>
          <p>{answer}</p>
        </Message.Content>
        <Message.Footer>
          <Message.Actions>
            <Message.CopyAction value={answer} />
            <Message.Action label="Retry">
              <RotateCcw size="1em" aria-hidden="true" />
            </Message.Action>
            <Message.Action
              label="Good response"
              pressed={rating === 'up'}
              onPressedChange={(pressed) => setRating(pressed ? 'up' : null)}
            >
              <ThumbsUp size="1em" aria-hidden="true" />
            </Message.Action>
            <Message.Action
              label="Bad response"
              pressed={rating === 'down'}
              onPressedChange={(pressed) => setRating(pressed ? 'down' : null)}
            >
              <ThumbsDown size="1em" aria-hidden="true" />
            </Message.Action>
          </Message.Actions>
          <span>Model 4 · 12:04</span>
        </Message.Footer>
      </Message.Root>
    </div>
  );
}

export function MessageReveal() {
  return (
    <div {...stylex.props(thread)}>
      <Message.Root from="user">
        <Message.Content>Write one line about the sea.</Message.Content>
        <Message.Footer>
          <Message.Actions reveal="hover">
            <Message.CopyAction />
          </Message.Actions>
        </Message.Footer>
      </Message.Root>
      <Message.Root from="assistant">
        <Message.Content>
          <p>The sea keeps every secret and returns each one with the tide.</p>
        </Message.Content>
        <Message.Footer>
          <Message.Actions reveal="hover">
            <Message.CopyAction />
            <Message.Action label="Retry">
              <RotateCcw size="1em" aria-hidden="true" />
            </Message.Action>
          </Message.Actions>
        </Message.Footer>
      </Message.Root>
    </div>
  );
}

export function MessageAvatarDemo() {
  return (
    <div {...stylex.props(thread)}>
      <Message.Root from="user">
        <Message.Avatar fallback="JD" />
        <Message.Content>Summarize the meeting notes in two lines.</Message.Content>
      </Message.Root>
      <Message.Root from="assistant">
        <Message.Avatar fallback="AI" />
        <Message.Content>
          <p>
            The team moves the launch to May 4. Design owns the new onboarding, and support gets a
            draft of the help articles by Friday.
          </p>
        </Message.Content>
      </Message.Root>
    </div>
  );
}

const replies = [
  'Sure. What would you like to know?',
  'Here is a short answer to that.',
  'That depends on the context. Can you tell me more?',
];

export function MessageAnimate() {
  const [turns, setTurns] = useState([{ id: 0, text: replies[0]!, fresh: false }]);
  const add = () =>
    setTurns((all) => [
      ...all,
      { id: all.length, text: replies[all.length % replies.length]!, fresh: true },
    ]);
  return (
    <div {...stylex.props(thread)}>
      {turns.map((turn) => (
        <Message.Root key={turn.id} from="assistant" animate={turn.fresh}>
          <Message.Content>
            <p>{turn.text}</p>
          </Message.Content>
        </Message.Root>
      ))}
      <div>
        <Button variant="outline" size="sm" onClick={add}>
          Add a message
        </Button>
      </div>
    </div>
  );
}

export function MessageRtl() {
  return (
    <div dir="rtl" lang="ar" {...stylex.props(thread)}>
      <Message.Root from="user" label="أنت">
        <Message.Avatar fallback="م" />
        <Message.Content>ما هي عاصمة فرنسا؟</Message.Content>
      </Message.Root>
      <Message.Root from="assistant" label="المساعد">
        <Message.Avatar fallback="AI" />
        <Message.Content>
          <p>باريس هي عاصمة فرنسا، وهي أيضًا أكبر مدنها.</p>
        </Message.Content>
        <Message.Footer>
          <Message.Actions>
            <Message.CopyAction labels={{ copy: 'نسخ', copied: 'تم النسخ' }} />
          </Message.Actions>
        </Message.Footer>
      </Message.Root>
    </div>
  );
}
