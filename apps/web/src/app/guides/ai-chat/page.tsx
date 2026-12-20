import Link from 'next/link';
import { CodeBlock } from '@/components/code-block';
import { ComponentPreview } from '@/components/component-preview';
import { Separator } from '@matixui/components/separator';
import { Table } from '@matixui/components/table';
import { StreamedCodeDemo } from './streamed-code-demo';

export const metadata = {
  title: 'AI chat — matix/ui',
  description:
    'Build a chat screen from the AI Elements, connect it to a chat backend, render Markdown, and add a model menu.',
};

const groups: { name: string; components: [string, string, string][] }[] = [
  {
    name: 'Thread',
    components: [
      ['Chat', 'chat', 'The scroll area of the thread. It follows a reply while it streams.'],
      ['Message', 'message', 'One turn: a bubble for the user, prose for the assistant, actions.'],
      ['PromptInput', 'prompt-input', 'The message field, with files, tools, and a send button.'],
      ['Suggestion', 'suggestion', 'Prompts that the user sends with one click.'],
      ['Context', 'context', 'How much of the context window the conversation uses.'],
      ['Checkpoint', 'checkpoint', 'A point in the thread that the user can return to.'],
      ['Shimmer', 'shimmer', 'Text that shows that work runs.'],
    ],
  },
  {
    name: 'Reply parts',
    components: [
      ['Reasoning', 'reasoning', 'The thinking of the model, in a panel that opens and closes.'],
      ['Tool', 'tool', 'One tool call, from the streamed input to the result.'],
      ['Confirmation', 'confirmation', 'Asks the user to approve or deny a tool call.'],
      ['Sources', 'sources', 'The links that the model used for the answer.'],
      ['InlineCitation', 'inline-citation', 'A source mark in a sentence, with a card of sources.'],
      ['ChainOfThought', 'chain-of-thought', 'The steps of the model, with search results.'],
    ],
  },
  {
    name: 'Agent work',
    components: [
      ['Task', 'task', 'The steps of an agent, with file names inline.'],
      ['Plan', 'plan', 'The steps that an agent decides on before it starts.'],
      ['Queue', 'queue', 'The todo list of an agent, in sections.'],
      ['Subagent', 'subagent', 'A run that an agent gives to a second agent.'],
      ['Trace', 'trace', 'Status lines for steps. Most parts above build on it.'],
    ],
  },
  {
    name: 'Code',
    components: [
      ['CodeBlock', 'code-block', 'A block of code with a copy button. No highlighter.'],
      ['Terminal', 'terminal', 'A shell command and its output.'],
      ['StackTrace', 'stack-trace', 'An error with its type, its message, and its frames.'],
      ['TestResults', 'test-results', 'A test run with its counts and suites.'],
      ['FileTree', 'file-tree', 'The files that an agent changed.'],
    ],
  },
];

const openRules: [string, string, string][] = [
  ['Reasoning', 'reasoning', 'Open while streaming. Closes 1 second after the stream ends.'],
  ['Tool', 'tool', 'Closed. Opens when the state becomes approval-requested.'],
  ['Sources', 'sources', 'Closed.'],
  ['ChainOfThought', 'chain-of-thought', 'Closed.'],
  ['Task', 'task', 'Closed, unless running. Opens when the status becomes running.'],
  ['Plan', 'plan', 'Open.'],
  ['Queue', 'queue', 'Each section is open.'],
  ['Subagent', 'subagent', 'Closed.'],
  ['Terminal', 'terminal', 'Closed until output arrives. Then open.'],
  ['StackTrace', 'stack-trace', 'Closed.'],
  ['TestResults', 'test-results', 'A failed suite is open. Each other suite is closed.'],
];

const parts: [string, string][] = [
  ['text', 'Message.Content, with your Markdown renderer'],
  ['reasoning', 'Reasoning.Root, Reasoning.Trigger, and Reasoning.Content'],
  ['tool-<name>, dynamic-tool', 'Tool.Root with the state, Tool.Header, Tool.Input, Tool.Output'],
  ['source-url', 'One Sources.Source in Sources.Content'],
];

const clientExample = `'use client';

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
});`;

const serverExample = `// app/api/chat/route.ts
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
}`;

const markdownExample = `// markdown.tsx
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
          const code = String(children).replace(/\\n$/, '');
          const language = /language-(\\w+)/.exec(className ?? '')?.[1];
          if (!language && !code.includes('\\n')) return <code>{code}</code>;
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
}`;

const highlightExample = `// highlighted-code.tsx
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
}`;

const modelExample = `import { ChevronDown } from 'lucide-react';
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
        render={<Button variant="ghost" size="sm" aria-label={\`Model: \${label}\`} />}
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
</PromptInput.Toolbar>`;

const filesExample = `import { useState } from 'react';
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
}`;

const ic = (text: string) => <code className="md-inline-code">{text}</code>;

export default function AiChatGuidePage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">AI chat</h1>
        <p className="docs-description">
          Build a chat screen from the AI Elements, and connect it to a chat backend.
        </p>
      </header>

      <div className="md-content">
        <p className="md-p">
          The AI Elements are 23 components for the screens of a chat or an agent. They take plain
          props: text, numbers, and status values such as {ic('streaming')}. No component reads the
          message format of an SDK, and the library has no dependency on one. You map the data of
          your backend to the props. The <Link href="/blocks#ai-chat">AI Chat block</Link> shows the
          parts together, with a scripted reply.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Which component does what</h2>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Group</Table.Header>
                <Table.Header>Component</Table.Header>
                <Table.Header>Use it for</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {groups.flatMap((group) =>
                group.components.map(([name, slug, use], index) => (
                  <Table.Row key={slug}>
                    <Table.Cell>{index === 0 ? group.name : null}</Table.Cell>
                    <Table.Cell>
                      <Link href={`/docs/${slug}`}>{ic(name)}</Link>
                    </Table.Cell>
                    <Table.Cell>{use}</Table.Cell>
                  </Table.Row>
                )),
              )}
            </Table.Body>
          </Table>
        </div>
        <p className="md-p">
          InlineCitation and Context open a <Link href="/docs/preview-card">PreviewCard</Link>. You
          can use it alone for a link preview.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Shared words</h2>
        <p className="md-p">The components use the same words for the same things:</p>
        <ul className="md-ul">
          <li className="md-li">
            A step, a task, or a run takes the Trace status: {ic('pending')}, {ic('running')},{' '}
            {ic('done')}, {ic('error')}, or {ic('skipped')}. TestResults and PromptInput keep the
            words of their domain. Tool and Confirmation take {ic('state')}, with the tool-call
            states of the chat SDK, so you pass them through.
          </li>
          <li className="md-li">A {ic('duration')} is in milliseconds.</li>
          <li className="md-li">The button that copies a text is the {ic('CopyButton')}.</li>
        </ul>

        <h3 className="md-h3">Open at first</h3>
        <p className="md-p">
          Each panel has its own default. A reader toggle wins over the default. Pass{' '}
          {ic('defaultOpen')} or {ic('open')} on the root to change it.
        </p>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Component</Table.Header>
                <Table.Header>Default</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {openRules.map(([name, slug, rule]) => (
                <Table.Row key={slug}>
                  <Table.Cell>
                    <Link href={`/docs/${slug}`}>{ic(name)}</Link>
                  </Table.Cell>
                  <Table.Cell>{rule}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>

        <Separator spacing="xl" />

        <h2 className="md-h2">Connect a chat backend</h2>
        <p className="md-p">A chat backend gives you four things. Map them as follows:</p>
        <ul className="md-ul">
          <li className="md-li">
            The status of the request goes to {ic('status')} on {ic('PromptInput.Root')}. The values
            are {ic('ready')}, {ic('submitted')}, {ic('streaming')}, and {ic('error')}. While the
            status is {ic('submitted')}, the send button shows a spinner. While it is{' '}
            {ic('streaming')}, the button is a stop button.
          </li>
          <li className="md-li">
            The stop function goes to {ic('onStop')} on {ic('PromptInput.Submit')}.
          </li>
          <li className="md-li">
            Each part of a reply goes to its own component. A reply can have text, reasoning, tool
            calls, and sources, in any order.
          </li>
          <li className="md-li">
            The function that sends the last request again goes to a {ic('Message.Action')} with the
            label &ldquo;Retry&rdquo;.
          </li>
        </ul>

        <h3 className="md-h3">Example: AI SDK</h3>
        <p className="md-p">
          The example below targets version 7 of the AI SDK ({ic('ai@7')} and{' '}
          {ic('@ai-sdk/react@4')}). In this version, a message has a list of {ic('parts')}. Each
          part has a {ic('type')}:
        </p>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Part type</Table.Header>
                <Table.Header>Component</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {parts.map(([type, component]) => (
                <Table.Row key={type}>
                  <Table.Cell>{ic(type)}</Table.Cell>
                  <Table.Cell>{component}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
        <p className="md-p">
          The {ic('status')} of {ic('useChat')} has the same four values as {ic('PromptInput.Root')}
          , so it goes in as it is. The {ic('state')} of a tool part has the values of{' '}
          {ic('Tool.Root')}, and one more: {ic('approval-responded')}. Map it to{' '}
          {ic('input-available')}.
        </p>
        <CodeBlock lang="tsx">{clientExample}</CodeBlock>
        <p className="md-p">The route streams the reply, with the reasoning and the sources:</p>
        <CodeBlock lang="ts">{serverExample}</CodeBlock>
        <ul className="md-ul">
          <li className="md-li">
            A reasoning part has no duration. {ic('Reasoning.Root')} measures it from the moment{' '}
            {ic('streaming')} turns on. For a reloaded chat, pass {ic('duration')} yourself, or the
            title says &ldquo;Thought&rdquo;.
          </li>
          <li className="md-li">
            For an approval, render a {ic('Confirmation')} when the tool state is{' '}
            {ic('approval-requested')}, and send the answer of the user back to the SDK.
          </li>
          <li className="md-li">
            For {ic('Context')}, send the token usage as message metadata from the route, and read
            it from {ic('message.metadata')}.
          </li>
          <li className="md-li">
            For files, see <Link href="#send-files">Send files</Link> below.
          </li>
        </ul>

        <h3 className="md-h3" id="send-files">
          Send files
        </h3>
        <p className="md-p">
          {ic('onFiles')} gives a {ic('File[]')}. Keep the files in state, and show them as{' '}
          {ic('PromptInput.Attachment')} chips. On submit, turn each file into a {ic('FileUIPart')}{' '}
          with a data URL, and pass the list as {ic('files')} to {ic('sendMessage')}. The function
          takes a {ic('FileList')} or a {ic('FileUIPart[]')}, not a {ic('File[]')}. The route reads
          the files from the message parts, and {ic('convertToModelMessages')} passes them to the
          model.
        </p>
        <CodeBlock lang="tsx">{filesExample}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Render Markdown</h2>
        <p className="md-p">
          A model writes Markdown. matix has no Markdown renderer, so you bring one. The example
          uses {ic('react-markdown')}. {ic('Message.Content')} styles the plain HTML that the
          renderer makes: paragraphs, headings, lists, links, quotes, tables, and inline code. Map
          each fenced code block to a {ic('CodeBlock')}:
        </p>
        <CodeBlock lang="tsx">{markdownExample}</CodeBlock>
        <ul className="md-ul">
          <li className="md-li">
            The renderer parses the full text on each new token. An open fence at the end of a
            stream renders as a code block until the fence closes.
          </li>
          <li className="md-li">
            For a long reply, split the text into blocks and memoize the blocks that are complete.
          </li>
        </ul>
        <h3 className="md-h3">Syntax colors</h3>
        <p className="md-p">
          The preview reveals pre-colored tokens from a fixed reply. For live replies, the Markdown
          example above uses {ic('HighlightedCode')} to color incoming code in the browser. The Code
          tab shows how to implement it with Shiki ({ic('bun add shiki')}). You can use any
          highlighter with {ic('CodeBlock')}.
        </p>
        <ul className="md-ul">
          <li className="md-li">
            The first code block loads Shiki, with two themes and a small set of languages. The page
            bundle does not include it. Add the languages that your model writes.
          </li>
          <li className="md-li">
            Until Shiki loads, the block shows the code with no colors. A language that is not in
            the set stays without colors.
          </li>
          <li className="md-li">
            Each token gets a {ic('light-dark()')} color. {ic('CodeBlock.Root')} sets the{' '}
            {ic('color-scheme')} that picks the light or the dark color. It follows a forced
            appearance ({ic('class="dark"')} or {ic('data-appearance="dark"')} with{' '}
            {ic('@matixui/tokens/appearance.css')}), and the OS setting when no appearance is
            forced. You need no CSS rule.
          </li>
          <li className="md-li">
            The colors come from the highlighter at run time, so each span takes them in{' '}
            {ic('style')}.
          </li>
        </ul>
        <ComponentPreview code={highlightExample}>
          <StreamedCodeDemo />
        </ComponentPreview>

        <Separator spacing="xl" />

        <h2 className="md-h2">Add a model menu</h2>
        <p className="md-p">
          matix has no model selector component. Put a {ic('Menu')} with radio items in{' '}
          {ic('PromptInput.Tools')}. The menu shows a dot next to the selected model, and the arrow
          keys move between the models.
        </p>
        <CodeBlock lang="tsx">{modelExample}</CodeBlock>
        <p className="md-p">
          The trigger has the name &ldquo;Model:&rdquo; and the selected model, so a screen reader
          user knows what the button changes. For a long list with search, use a{' '}
          <Link href="/docs/combobox">Combobox</Link>.
        </p>
      </div>
    </article>
  );
}
