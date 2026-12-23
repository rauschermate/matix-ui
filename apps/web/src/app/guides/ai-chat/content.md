---
title: AI chat
description: Build a chat screen from the AI Elements, and connect it to a chat backend.
---

The AI Elements are 23 components for the screens of a chat or an agent. They take plain props: text, numbers, and status values such as `streaming`. No component reads the message format of an SDK, and the library has no dependency on one. You map the data of your backend to the props. The [AI Chat block](/blocks#ai-chat) shows the parts together, with a scripted reply.

---

## Which component does what

| Group       | Component                                  | Use it for                                                          |
| ----------- | ------------------------------------------ | ------------------------------------------------------------------- |
| Thread      | [`Chat`](/docs/chat)                       | The scroll area of the thread. It follows a reply while it streams. |
|             | [`Message`](/docs/message)                 | One turn: a bubble for the user, prose for the assistant, actions.  |
|             | [`PromptInput`](/docs/prompt-input)        | The message field, with files, tools, and a send button.            |
|             | [`Suggestion`](/docs/suggestion)           | Prompts that the user sends with one click.                         |
|             | [`Context`](/docs/context)                 | How much of the context window the conversation uses.               |
|             | [`Checkpoint`](/docs/checkpoint)           | A point in the thread that the user can return to.                  |
|             | [`Shimmer`](/docs/shimmer)                 | Text that shows that work runs.                                     |
| Reply parts | [`Reasoning`](/docs/reasoning)             | The thinking of the model, in a panel that opens and closes.        |
|             | [`Tool`](/docs/tool)                       | One tool call, from the streamed input to the result.               |
|             | [`Confirmation`](/docs/confirmation)       | Asks the user to approve or deny a tool call.                       |
|             | [`Sources`](/docs/sources)                 | The links that the model used for the answer.                       |
|             | [`InlineCitation`](/docs/inline-citation)  | A source mark in a sentence, with a card of sources.                |
|             | [`ChainOfThought`](/docs/chain-of-thought) | The steps of the model, with search results.                        |
| Agent work  | [`Task`](/docs/task)                       | The steps of an agent, with file names inline.                      |
|             | [`Plan`](/docs/plan)                       | The steps that an agent decides on before it starts.                |
|             | [`Queue`](/docs/queue)                     | The todo list of an agent, in sections.                             |
|             | [`Subagent`](/docs/subagent)               | A run that an agent gives to a second agent.                        |
|             | [`Trace`](/docs/trace)                     | Status lines for steps. Most parts above build on it.               |
| Code        | [`CodeBlock`](/docs/code-block)            | A block of code with a copy button. No highlighter.                 |
|             | [`Terminal`](/docs/terminal)               | A shell command and its output.                                     |
|             | [`StackTrace`](/docs/stack-trace)          | An error with its type, its message, and its frames.                |
|             | [`TestResults`](/docs/test-results)        | A test run with its counts and suites.                              |
|             | [`FileTree`](/docs/file-tree)              | The files that an agent changed.                                    |

InlineCitation and Context open a [PreviewCard](/docs/preview-card). You can use it alone for a link preview.

---

## Shared words

The components use the same words for the same things:

- A step, a task, or a run takes the Trace status: `pending`, `running`, `done`, `error`, or `skipped`. TestResults and PromptInput keep the words of their domain. Tool and Confirmation take `state`, with the tool-call states of the chat SDK, so you pass them through.
- A `duration` is in milliseconds.
- The button that copies a text is the `CopyButton`.

### Open at first

Each panel has its own default. A reader toggle wins over the default. Pass `defaultOpen` or `open` on the root to change it.

| Component                                  | Default                                                        |
| ------------------------------------------ | -------------------------------------------------------------- |
| [`Reasoning`](/docs/reasoning)             | Open while streaming. Closes 1 second after the stream ends.   |
| [`Tool`](/docs/tool)                       | Closed. Opens when the state becomes approval-requested.       |
| [`Sources`](/docs/sources)                 | Closed.                                                        |
| [`ChainOfThought`](/docs/chain-of-thought) | Closed.                                                        |
| [`Task`](/docs/task)                       | Closed, unless running. Opens when the status becomes running. |
| [`Plan`](/docs/plan)                       | Open.                                                          |
| [`Queue`](/docs/queue)                     | Each section is open.                                          |
| [`Subagent`](/docs/subagent)               | Closed.                                                        |
| [`Terminal`](/docs/terminal)               | Closed until output arrives. Then open.                        |
| [`StackTrace`](/docs/stack-trace)          | Closed.                                                        |
| [`TestResults`](/docs/test-results)        | A failed suite is open. Each other suite is closed.            |

---

## Connect a chat backend

A chat backend gives you four things. Map them as follows:

- The status of the request goes to `status` on `PromptInput.Root`. The values are `ready`, `submitted`, `streaming`, and `error`. While the status is `submitted`, the send button shows a spinner. While it is `streaming`, the button is a stop button.
- The stop function goes to `onStop` on `PromptInput.Submit`.
- Each part of a reply goes to its own component. A reply can have text, reasoning, tool calls, and sources, in any order.
- The function that sends the last request again goes to a `Message.Action` with the label “Retry”.

### Example: AI SDK

The example below targets version 7 of the AI SDK (`ai@7` and `@ai-sdk/react@4`). In this version, a message has a list of `parts`. Each part has a `type`:

| Part type                   | Component                                                      |
| --------------------------- | -------------------------------------------------------------- |
| `text`                      | Message.Content, with your Markdown renderer                   |
| `reasoning`                 | Reasoning.Root, Reasoning.Trigger, and Reasoning.Content       |
| `tool-<name>, dynamic-tool` | Tool.Root with the state, Tool.Header, Tool.Input, Tool.Output |
| `source-url`                | One Sources.Source in Sources.Content                          |

The `status` of `useChat` has the same four values as `PromptInput.Root`, so it goes in as it is. The `state` of a tool part has the values of `Tool.Root`, and one more: `approval-responded`. Map it to `input-available`.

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

function Turn({ message, done, onRetry }: { message: UIMessage; done: boolean; onRetry: () => void }) {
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
              <Tool.Header name={toolName(part)} />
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

The route streams the reply, with the reasoning and the sources:

```tsx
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

- A reasoning part has no duration. `Reasoning.Root` measures it from the moment `streaming` turns on. For a reloaded chat, pass `duration` yourself, or the title says “Thought”.
- For an approval, render a `Confirmation` when the tool state is `approval-requested`, and send the answer of the user back to the SDK.
- For `Context`, send the token usage as message metadata from the route, and read it from `message.metadata`.
- For files, see [Send files](#send-files) below.

### Send files

`onFiles` gives a `File[]`. Keep the files in state, and show them as `PromptInput.Attachment` chips. On submit, turn each file into a `FileUIPart` with a data URL, and pass the list as `files` to `sendMessage`. The function takes a `FileList` or a `FileUIPart[]`, not a `File[]`. The route reads the files from the message parts, and `convertToModelMessages` passes them to the model.

```tsx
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

---

## Render Markdown

A model writes Markdown. matix has no Markdown renderer, so you bring one. The example uses `react-markdown`. `Message.Content` styles the plain HTML that the renderer makes: paragraphs, headings, lists, links, quotes, tables, and inline code. Map each fenced code block to a `CodeBlock`:

```tsx
// markdown.tsx
import ReactMarkdown from 'react-markdown';
import { CodeBlock } from '@matixui/components/code-block';
import { HighlightedCode } from './highlighted-code';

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
              <HighlightedCode code={code} lang={language} />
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

- The renderer parses the full text on each new token. An open fence at the end of a stream renders as a code block until the fence closes.
- For a long reply, split the text into blocks and memoize the blocks that are complete.

### Syntax colors

The preview reveals pre-colored tokens from a fixed reply. For live replies, the Markdown example above uses `HighlightedCode` to color incoming code in the browser. The Code tab shows how to implement it with Shiki (`bun add shiki`). You can use any highlighter with `CodeBlock`.

- The first code block loads Shiki, with two themes and a small set of languages. The page bundle does not include it. Add the languages that your model writes.
- Until Shiki loads, the block shows the code with no colors. A language that is not in the set stays without colors.
- Each token gets a `light-dark()` color. `CodeBlock.Root` sets the `color-scheme` that picks the light or the dark color. It follows a forced appearance (`class="dark"` or `data-appearance="dark"` with `@matixui/tokens/appearance.css`), and the OS setting when no appearance is forced. You need no CSS rule.
- The colors come from the highlighter at run time, so each span takes them in `style`.

```tsx live=streamed-code
// highlighted-code.tsx
'use client';

import { Suspense, use } from 'react';
import type { HighlighterCore } from 'shiki/core';
import { CodeBlock } from '@matixui/components/code-block';

let highlighter: Promise<HighlighterCore> | undefined;

// The first code block loads Shiki. The page bundle does not include it. The
// JavaScript regex engine needs no WebAssembly file.
function loadHighlighter() {
  highlighter ??= Promise.all([import('shiki/core'), import('shiki/engine/javascript')]).then(
    ([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
      createHighlighterCore({
        themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
        langs: [
          import('shiki/langs/tsx.mjs'),
          import('shiki/langs/typescript.mjs'),
          import('shiki/langs/jsx.mjs'),
          import('shiki/langs/javascript.mjs'),
          import('shiki/langs/json.mjs'),
          import('shiki/langs/css.mjs'),
          import('shiki/langs/shellscript.mjs'),
          import('shiki/langs/python.mjs'),
        ],
        engine: createJavaScriptRegexEngine(),
      }),
  );
  return highlighter;
}

export function HighlightedCode({ code, lang }: { code: string; lang?: string }) {
  const plain = <CodeBlock.Content>{code}</CodeBlock.Content>;
  if (!lang) return plain;
  return (
    <Suspense fallback={plain}>
      <Tokens code={code} lang={lang} />
    </Suspense>
  );
}

function Tokens({ code, lang }: { code: string; lang: string }) {
  const shiki = use(loadHighlighter());
  if (!shiki.getLoadedLanguages().includes(lang)) {
    return <CodeBlock.Content>{code}</CodeBlock.Content>;
  }

  const { tokens } = shiki.codeToTokens(code, {
    lang,
    themes: { light: 'github-light', dark: 'github-dark' },
    // CodeBlock.Root sets the color-scheme that picks one of the two colors.
    defaultColor: 'light-dark()',
  });

  return (
    <CodeBlock.Content>
      {tokens.map((line, i) => (
        <CodeBlock.Line key={i}>
          {line.map((token, j) => (
            <span key={j} style={token.htmlStyle}>
              {token.content}
            </span>
          ))}
        </CodeBlock.Line>
      ))}
    </CodeBlock.Content>
  );
}
```

---

## Add a model menu

matix has no model selector component. Put a `Menu` with radio items in `PromptInput.Tools`. The menu shows a dot next to the selected model, and the arrow keys move between the models.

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
      <Menu.Trigger
        render={<Button variant="ghost" size="sm" aria-label={`Model: ${label}`} />}
      >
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
</PromptInput.Toolbar>
```

The trigger has the name “Model:” and the selected model, so a screen reader user knows what the button changes. For a long list with search, use a [Combobox](/docs/combobox).
