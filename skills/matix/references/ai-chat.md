# AI chat with matix

Read this file before you build a chat or agent screen. The AI Elements take plain props.
No component reads the message format of an SDK, and matix has no dependency on one. You
map the data of your backend to the props.

The same content is on the docs site: `/guides/ai-chat` (https://matixui.com/guides/ai-chat).
The block `/blocks#ai-chat` shows the parts together, with a scripted reply. The props of
each component are in `../../matix-migrate/references/00-matix-api.md` § AI Elements.

The code below targets `ai@7` and `@ai-sdk/react@4`. It also needs `react-markdown` and an
icon library (the examples use `lucide-react`). Install them with the package manager of
the project.

## What to map

| Backend                            | matix                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------- |
| `status` of `useChat`              | `status` on `PromptInput.Root`: `ready` `submitted` `streaming` `error` |
| `stop`                             | `onStop` on `PromptInput.Submit`                                        |
| `regenerate`                       | a `Message.Action` with the label "Retry"                               |
| part `text`                        | `Message.Content` with your Markdown renderer                           |
| part `reasoning`                   | `Reasoning.Root`, `Reasoning.Trigger`, `Reasoning.Content`              |
| part `tool-<name>`, `dynamic-tool` | `Tool.Root` with the state, `Tool.Trigger`, `Tool.Input`, `Tool.Output` |
| part `source-url`                  | one `Sources.Source` in `Sources.Content`                               |

The `state` of a tool part has the values of `Tool.Root`, and one more: `approval-responded`.
Map it to `input-available`.

## Client: map the parts

```tsx
'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import * as stylex from '@stylexjs/stylex';
import { RotateCcw } from 'lucide-react';
import { Chat } from '@matixui/components/chat';
import { Message } from '@matixui/components/message';
import { PromptInput } from '@matixui/components/prompt-input';
import { Reasoning } from '@matixui/components/reasoning';
import { Sources } from '@matixui/components/sources';
import { Tool, type ToolState } from '@matixui/components/tool';
import { Markdown } from './markdown';

type Part = UIMessage['parts'][number];
type ToolPart = Extract<Part, { toolCallId: string }>;

const isTool = (part: Part): part is ToolPart => 'toolCallId' in part;
const toolName = (part: ToolPart) =>
  part.type === 'dynamic-tool' ? part.toolName : part.type.slice('tool-'.length);

// The SDK has one more state than Tool: the user answered an approval, and
// the call runs.
const toolState = (state: ToolPart['state']): ToolState =>
  state === 'approval-responded' ? 'input-available' : state;

export function Assistant() {
  const { messages, sendMessage, status, stop, regenerate } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });
  const last = messages.at(-1);

  return (
    <div {...stylex.props(styles.panel)}>
      <Chat.Root sx={styles.chat}>
        <Chat.Viewport>
          <Chat.Content streaming={status === 'submitted' || status === 'streaming'}>
            {messages.map((message) => (
              <Chat.Item key={message.id}>
                <Turn
                  message={message}
                  done={message !== last || status === 'ready' || status === 'error'}
                  onRetry={() => regenerate({ messageId: message.id })}
                />
              </Chat.Item>
            ))}
          </Chat.Content>
        </Chat.Viewport>
        <Chat.ScrollButton />
      </Chat.Root>

      <PromptInput.Root
        status={status}
        onSubmit={({ text }, event) => {
          void sendMessage({ text });
          event.currentTarget.reset();
        }}
      >
        <PromptInput.Textarea placeholder="Ask anything" />
        <PromptInput.Toolbar>
          <PromptInput.Tools />
          <PromptInput.Submit onStop={() => void stop()} />
        </PromptInput.Toolbar>
      </PromptInput.Root>
    </div>
  );
}

function Turn({
  message,
  done,
  onRetry,
}: {
  message: UIMessage;
  done: boolean;
  onRetry: () => void;
}) {
  const sources = message.parts.filter((part) => part.type === 'source-url');

  return (
    <Message.Root from={message.role === 'user' ? 'user' : 'assistant'}>
      {message.parts.map((part, index) => {
        if (part.type === 'text') {
          return (
            <Message.Content key={index}>
              <Markdown>{part.text}</Markdown>
            </Message.Content>
          );
        }
        if (part.type === 'reasoning') {
          return (
            <Reasoning.Root key={index} streaming={part.state === 'streaming'}>
              <Reasoning.Trigger />
              <Reasoning.Content>{part.text}</Reasoning.Content>
            </Reasoning.Root>
          );
        }
        if (isTool(part)) {
          return (
            <Tool.Root key={part.toolCallId} state={toolState(part.state)}>
              <Tool.Trigger name={toolName(part)} />
              <Tool.Content>
                <Tool.Input input={part.input} />
                <Tool.Output
                  output={'output' in part ? part.output : undefined}
                  errorText={'errorText' in part ? part.errorText : undefined}
                />
              </Tool.Content>
            </Tool.Root>
          );
        }
        return null;
      })}

      {sources.length > 0 && (
        <Sources.Root>
          <Sources.Trigger count={sources.length} />
          <Sources.Content>
            {sources.map((source) => (
              <Sources.Source key={source.sourceId} href={source.url} title={source.title} />
            ))}
          </Sources.Content>
        </Sources.Root>
      )}

      {message.role === 'assistant' && done && (
        <Message.Footer>
          <Message.Actions>
            <Message.CopyButton />
            <Message.Action label="Retry" onClick={onRetry}>
              <RotateCcw size="1em" aria-hidden="true" />
            </Message.Action>
          </Message.Actions>
        </Message.Footer>
      )}
    </Message.Root>
  );
}

const styles = stylex.create({
  panel: { display: 'flex', flexDirection: 'column', gap: 16, height: '100dvh' },
  chat: { flexGrow: 1, minHeight: 0 },
});
```

## Server route

```ts
// app/api/chat/route.ts
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai';

export async function POST(request: Request) {
  const { messages }: { messages: UIMessage[] } = await request.json();

  const result = streamText({
    model: 'your-provider/your-model',
    messages: await convertToModelMessages(messages),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      sendReasoning: true,
      sendSources: true,
    }),
  });
}
```

- A reasoning part has no duration. To show "Thought for 4 seconds", measure the time from
  the first reasoning text to the first answer text, and pass it as `duration` (milliseconds).
- For an approval, render a `Confirmation` when the tool state is `approval-requested`, and
  send the answer of the user back to the SDK.
- For `Context`, send the token usage as message metadata from the route, and read it from
  `message.metadata`.

## Markdown

matix has no Markdown renderer. Use `react-markdown`. `Message.Content` styles the plain HTML
that it makes: paragraphs, headings, lists, links, quotes, tables, and inline code. Map each
fenced code block to a `CodeBlock`.

```tsx
// markdown.tsx
import ReactMarkdown from 'react-markdown';
import { CodeBlock } from '@matixui/components/code-block';

export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        // CodeBlock draws its own box, so the <pre> around a fence goes away.
        pre: ({ children }) => <>{children}</>,
        code: ({ className, children }) => {
          const code = String(children).replace(/\n$/, '');
          const language = /language-(\w+)/.exec(className ?? '')?.[1];
          if (!language && !code.includes('\n')) return <code>{code}</code>;
          return (
            <CodeBlock.Root>
              <CodeBlock.Header>
                <CodeBlock.Title>{language ?? 'text'}</CodeBlock.Title>
                <CodeBlock.Actions>
                  <CodeBlock.CopyButton />
                </CodeBlock.Actions>
              </CodeBlock.Header>
              <CodeBlock.Content>{code}</CodeBlock.Content>
            </CodeBlock.Root>
          );
        },
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
```

- The renderer parses the full text on each new token. An open fence at the end of a stream
  renders as a code block until the fence closes.
- For a long reply, split the text into blocks and memoize the blocks that are complete.
- `CodeBlock` has no syntax highlighter. To add colors, run a highlighter of your choice, and
  pass one `CodeBlock.Line` for each line, with the colored spans as children:

```tsx
<CodeBlock.Content>
  {lines.map((tokens, index) => (
    <CodeBlock.Line key={index}>
      {tokens.map((token, i) => (
        <span key={i} {...stylex.props(syntax[token.kind])}>
          {token.text}
        </span>
      ))}
    </CodeBlock.Line>
  ))}
</CodeBlock.Content>
```

## Model menu

matix has no model selector component. Put a `Menu` with radio items in `PromptInput.Tools`.
For a long list with search, use a `Combobox`.

```tsx
import { ChevronDown } from 'lucide-react';
import { Button } from '@matixui/components/button';
import { Menu } from '@matixui/components/menu';
import { PromptInput } from '@matixui/components/prompt-input';

const models = [
  { id: 'quick', label: 'Quick' },
  { id: 'standard', label: 'Standard' },
  { id: 'deep', label: 'Deep' },
];

function ModelMenu({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const label = models.find((model) => model.id === value)?.label;
  return (
    <Menu.Root>
      <Menu.Trigger render={<Button variant="ghost" size="sm" aria-label={`Model: ${label}`} />}>
        {label}
        <ChevronDown size="1em" aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="top" align="start">
          <Menu.Popup>
            <Menu.RadioGroup value={value} onValueChange={(id) => onChange(String(id))}>
              {models.map((model) => (
                <Menu.RadioItem key={model.id} value={model.id}>
                  <Menu.RadioItemIndicator />
                  {model.label}
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

<PromptInput.Toolbar>
  <PromptInput.Tools>
    <PromptInput.AttachButton />
    <ModelMenu value={model} onChange={setModel} />
  </PromptInput.Tools>
  <PromptInput.Submit onStop={stop} />
</PromptInput.Toolbar>;
```

Send the chosen model with the request: `sendMessage({ text }, { body: { model } })`. The
route reads `model` from the JSON body next to `messages`.

## Files

`onFiles` on `PromptInput.Root` gives a `File[]`. `sendMessage` takes a `FileList` or a
`FileUIPart[]`, not a `File[]`. Keep the files in state, show them as `PromptInput.Attachment`
chips, and turn each file into a `FileUIPart` with a data URL on submit.

```tsx
'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type FileUIPart } from 'ai';
import { PromptInput } from '@matixui/components/prompt-input';

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function toFileParts(files: File[]): Promise<FileUIPart[]> {
  return Promise.all(
    files.map(async (file) => ({
      type: 'file' as const,
      mediaType: file.type || 'application/octet-stream',
      filename: file.name,
      url: await readAsDataUrl(file),
    })),
  );
}

export function Composer() {
  const { sendMessage, status, stop } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });
  const [files, setFiles] = useState<File[]>([]);

  return (
    <PromptInput.Root
      status={status}
      onFiles={(added) => setFiles((current) => [...current, ...added])}
      onSubmit={async ({ text }, event) => {
        const form = event.currentTarget;
        const parts = await toFileParts(files);
        void sendMessage({ text, files: parts });
        setFiles([]);
        form.reset();
      }}
    >
      {files.length > 0 && (
        <PromptInput.Attachments>
          {files.map((file, index) => (
            <PromptInput.Attachment
              key={file.name + index}
              name={file.name}
              onRemove={() => setFiles((current) => current.filter((item) => item !== file))}
            />
          ))}
        </PromptInput.Attachments>
      )}
      <PromptInput.Textarea placeholder="Ask anything" />
      <PromptInput.Toolbar>
        <PromptInput.Tools>
          <PromptInput.AttachButton multiple />
        </PromptInput.Tools>
        <PromptInput.Submit onStop={() => void stop()} />
      </PromptInput.Toolbar>
    </PromptInput.Root>
  );
}
```
