export const MessageDefaultCode = `import { Message } from '@matixui/components/message';

<Message.Root from="user">
  <Message.Content>What does a 503 status code mean?</Message.Content>
</Message.Root>

<Message.Root from="assistant">
  <Message.Content>
    <p>
      A <code>503 Service Unavailable</code> response means the server cannot handle
      the request right now.
    </p>
    <p>Try the request again later.</p>
  </Message.Content>
</Message.Root>`;

export const MessageConversationCode = `{messages.map((message) => (
  <Message.Root key={message.id} from={message.role}>
    <Message.Content>{message.text}</Message.Content>
  </Message.Root>
))}`;

export const MessageProseCode = `<Message.Root>
  <Message.Content>
    <h2>Fetch a user</h2>
    <p>The function calls <code>/api/users/:id</code> and returns the parsed body.</p>
    <CodeBlock.Root>
      <CodeBlock.Header>
        <CodeBlock.Title>get-user.ts</CodeBlock.Title>
        <CodeBlock.Actions>
          <CodeBlock.CopyButton />
        </CodeBlock.Actions>
      </CodeBlock.Header>
      <CodeBlock.Content aria-label="get-user.ts">{code}</CodeBlock.Content>
    </CodeBlock.Root>
    <h3>Status codes</h3>
    <table>…</table>
    <h3>Next steps</h3>
    <ol>…</ol>
    <blockquote>…</blockquote>
  </Message.Content>
</Message.Root>`;

export const MessageActionsCode = `const [rating, setRating] = useState<'up' | 'down' | null>(null);

<Message.Root>
  <Message.Content>
    <p>{answer}</p>
  </Message.Content>
  <Message.Footer>
    <Message.Actions>
      <Message.CopyAction value={answer} />
      <Message.Action label="Retry" onClick={retry}>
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
</Message.Root>`;

export const MessageRevealCode = `<Message.Root>
  <Message.Content>…</Message.Content>
  <Message.Footer>
    <Message.Actions reveal="hover">
      <Message.CopyAction />
      <Message.Action label="Retry">
        <RotateCcw size="1em" aria-hidden="true" />
      </Message.Action>
    </Message.Actions>
  </Message.Footer>
</Message.Root>`;

export const MessageAvatarCode = `<Message.Root from="user">
  <Message.Avatar fallback="JD" />
  <Message.Content>Summarize the meeting notes in two lines.</Message.Content>
</Message.Root>

<Message.Root from="assistant">
  <Message.Avatar fallback="AI" />
  <Message.Content>…</Message.Content>
</Message.Root>`;

export const MessageAnimateCode = `{messages.map((message) => (
  <Message.Root
    key={message.id}
    from={message.role}
    // Only a message that arrives now. The history mounts without motion.
    animate={message.createdAt > mountedAt}
  >
    <Message.Content>{message.text}</Message.Content>
  </Message.Root>
))}`;

export const MessageRtlCode = `<div dir="rtl" lang="ar">
  <Message.Root from="user" label="أنت">
    <Message.Avatar fallback="م" />
    <Message.Content>ما هي عاصمة فرنسا؟</Message.Content>
  </Message.Root>
  <Message.Root from="assistant" label="المساعد">
    <Message.Avatar fallback="AI" />
    <Message.Content>
      <p>باريس هي عاصمة فرنسا، وهي أيضًا أكبر مدنها.</p>
    </Message.Content>
  </Message.Root>
</div>`;
