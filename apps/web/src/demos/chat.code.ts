export const ChatDefaultCode = `import { Chat } from '@matixui/components/chat';

<Chat.Root sx={styles.frame}>
  <Chat.Viewport>
    <Chat.Content streaming={streaming}>
      {messages.map((message) => (
        <Chat.Item key={message.id}>
          <MyMessage message={message} />
        </Chat.Item>
      ))}
    </Chat.Content>
  </Chat.Viewport>
  <Chat.ScrollButton />
</Chat.Root>`;

export const ChatNoAutoScrollCode = `<Chat.Root autoScroll={false} sx={styles.frame}>
  <Chat.Viewport>
    <Chat.Content>…</Chat.Content>
  </Chat.Viewport>
  <Chat.ScrollButton />
</Chat.Root>`;

export const ChatEmptyCode = `import { MessageSquare } from 'lucide-react';

<Chat.Root sx={styles.frame}>
  <Chat.Viewport>
    <Chat.Content>
      {messages.map((message) => (
        <Chat.Item key={message.id}>…</Chat.Item>
      ))}
    </Chat.Content>
    <Chat.EmptyState
      icon={<MessageSquare size="1em" />}
      title="Start a conversation"
      description="Ask about tokens, themes, or components. The answers stay in this thread."
    >
      <Button variant="outline" size="sm">What does a design token do?</Button>
    </Chat.EmptyState>
  </Chat.Viewport>
</Chat.Root>`;

export const ChatLayoutCode = `const styles = stylex.create({
  panel: { display: 'flex', flexDirection: 'column', height: 400 },
  chat: { flexGrow: 1, minHeight: 0 },
});

<div {...stylex.props(styles.panel)}>
  <header>Support</header>
  <Chat.Root sx={styles.chat}>
    <Chat.Viewport>
      <Chat.Content streaming={streaming}>…</Chat.Content>
    </Chat.Viewport>
    <Chat.ScrollButton />
  </Chat.Root>
  <form onSubmit={send}>
    <Input aria-label="Message" placeholder="Write a message" />
    <Button type="submit" size="sm">Send</Button>
  </form>
</div>`;
