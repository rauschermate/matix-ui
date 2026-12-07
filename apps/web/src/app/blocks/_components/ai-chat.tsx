'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import {
  ChevronDown,
  FileText,
  MessageSquare,
  RotateCcw,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Badge } from '@matixui/components/badge';
import { Button } from '@matixui/components/button';
import { Chat, type ChatActions } from '@matixui/components/chat';
import { CodeBlock } from '@matixui/components/code-block';
import { Context } from '@matixui/components/context';
import { IconButton } from '@matixui/components/icon-button';
import { InlineCitation } from '@matixui/components/inline-citation';
import { Menu } from '@matixui/components/menu';
import { Message } from '@matixui/components/message';
import { PromptInput, type PromptInputStatus } from '@matixui/components/prompt-input';
import { Reasoning } from '@matixui/components/reasoning';
import { Sources } from '@matixui/components/sources';
import { Suggestion } from '@matixui/components/suggestion';
import { Tool, type ToolState } from '@matixui/components/tool';
import { Tooltip } from '@matixui/components/tooltip';
import { styles } from './ai-chat.styles';

// The replies come from a script, so the block runs with no network. In your
// app, `send`, `stop`, and `retry` call your chat backend, and the state of
// each reply comes from its stream.

interface Source {
  href: string;
  title: string;
  description: string;
}

type Segment = string | { cite: string; sources: Source[] };

type Block = { type: 'text'; segments: Segment[] } | { type: 'code'; title: string; code: string };

interface Script {
  prompt: string;
  reasoning: string;
  tool: { name: string; input: unknown; output: unknown };
  answer: Block[];
  sources: Source[];
}

const MDN_ABORT: Source = {
  href: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController',
  title: 'AbortController',
  description: 'An object that aborts one or more web requests.',
};
const MDN_FETCH: Source = {
  href: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch',
  title: 'Window: fetch() method',
  description: 'Starts a request and returns a promise for the response.',
};
const MDN_TIMEOUT: Source = {
  href: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout',
  title: 'Window: setTimeout() method',
  description: 'Runs a function once, after a delay.',
};
const REACT_EFFECT: Source = {
  href: 'https://react.dev/reference/react/useEffect',
  title: 'useEffect',
  description: 'Connects a component to an external system.',
};
const REACT_DEFERRED: Source = {
  href: 'https://react.dev/reference/react/useDeferredValue',
  title: 'useDeferredValue',
  description: 'Defers an update of a part of the UI.',
};
const REACT_STRICT: Source = {
  href: 'https://react.dev/reference/react/StrictMode',
  title: 'StrictMode',
  description: 'Finds common bugs in components early, in development.',
};
const REACT_SYNC: Source = {
  href: 'https://react.dev/learn/synchronizing-with-effects',
  title: 'Synchronizing with Effects',
  description: 'How to write an effect and its cleanup.',
};

const SCRIPTS: Script[] = [
  {
    prompt: 'How do I cancel a fetch when the search text changes?',
    reasoning:
      'The old request must stop when a new search starts. An AbortController fits: each run of the effect makes one, and the cleanup aborts it. I check the name of the error, so the code can ignore it. Then I give a short hook.',
    tool: {
      name: 'search_docs',
      input: { query: 'abort fetch AbortController error name' },
      output: { results: [MDN_ABORT.title, MDN_FETCH.title, REACT_EFFECT.title] },
    },
    answer: [
      {
        type: 'text',
        segments: [
          'Make an AbortController in the effect, and pass its signal to fetch. ',
          {
            cite: 'When the text changes, the cleanup calls abort(), and the old request rejects with an AbortError',
            sources: [MDN_ABORT, MDN_FETCH],
          },
          '.',
        ],
      },
      {
        type: 'code',
        title: 'use-search.ts',
        code: `function useSearch(query: string) {
  const [results, setResults] = useState<Result[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const url = \`/api/search?q=\${encodeURIComponent(query)}\`;
    fetch(url, { signal: controller.signal })
      .then((response) => response.json())
      .then(setResults)
      .catch((error) => {
        if (error.name !== 'AbortError') throw error;
      });
    return () => controller.abort();
  }, [query]);

  return results;
}`,
      },
      {
        type: 'text',
        segments: [
          'The check of the error name keeps the console clean. ',
          {
            cite: 'React runs the cleanup before the next effect and when the component unmounts',
            sources: [REACT_EFFECT],
          },
          ', so a slow answer cannot replace a newer one.',
        ],
      },
    ],
    sources: [MDN_ABORT, MDN_FETCH, REACT_EFFECT],
  },
  {
    prompt: 'Debounce a search input in React',
    reasoning:
      'A debounce waits until the user stops typing. A small hook with setTimeout does it, and the cleanup clears the timer. If the work is only rendering, a deferred value is a second option. I look up both.',
    tool: {
      name: 'search_docs',
      input: { query: 'debounce input setTimeout useDeferredValue' },
      output: { results: [MDN_TIMEOUT.title, REACT_DEFERRED.title] },
    },
    answer: [
      {
        type: 'text',
        segments: [
          'Keep the text in state, and derive a second value that changes only after a pause. ',
          {
            cite: 'Each new key clears the timer of the key before it, so only the last value arrives',
            sources: [MDN_TIMEOUT],
          },
          '.',
        ],
      },
      {
        type: 'code',
        title: 'use-debounced-value.ts',
        code: `function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`,
      },
      {
        type: 'text',
        segments: [
          'Give the debounced value to your fetch. If the work is only rendering, ',
          {
            cite: 'useDeferredValue keeps the input responsive with no fixed delay',
            sources: [REACT_DEFERRED],
          },
          '.',
        ],
      },
    ],
    sources: [MDN_TIMEOUT, REACT_DEFERRED],
  },
  {
    prompt: 'Why does my effect run twice in development?',
    reasoning:
      'This is Strict Mode. In development, React mounts each component, unmounts it, and mounts it again, to find effects with no cleanup. A production build runs the effect once. The fix is a correct cleanup, not a flag.',
    tool: {
      name: 'search_docs',
      input: { query: 'Strict Mode effect runs twice development' },
      output: { results: [REACT_STRICT.title, REACT_SYNC.title] },
    },
    answer: [
      {
        type: 'text',
        segments: [
          {
            cite: 'In development, Strict Mode runs each effect, then its cleanup, then the effect again',
            sources: [REACT_STRICT],
          },
          '. The second run shows an effect that does not clean up. A production build runs the effect once.',
        ],
      },
      {
        type: 'code',
        title: 'chat-room.tsx',
        code: `useEffect(() => {
  const connection = createConnection(roomId);
  connection.connect();
  return () => connection.disconnect();
}, [roomId]);`,
      },
      {
        type: 'text',
        segments: [
          'Do not block the second run with a ref. ',
          {
            cite: 'Write a cleanup that undoes the work of the effect, and the second run does no harm',
            sources: [REACT_SYNC],
          },
          '.',
        ],
      },
    ],
    sources: [REACT_STRICT, REACT_SYNC],
  },
];

const MODELS = [
  { id: 'quick', label: 'Quick', maxTokens: 128_000 },
  { id: 'standard', label: 'Standard', maxTokens: 200_000 },
  { id: 'deep', label: 'Deep', maxTokens: 400_000 },
];

// The tokens of the system prompt and the tool definitions.
const BASE_TOKENS = 1_840;

// Words with their trailing space, so a join gives back the text.
const words = (text: string) => text.match(/\S+\s*/g) ?? [];
const segmentText = (segment: Segment) => (typeof segment === 'string' ? segment : segment.cite);
const unitsOf = (block: Block) =>
  block.type === 'code'
    ? block.code.split('\n').length
    : block.segments.reduce((sum, segment) => sum + words(segmentText(segment)).length, 0);

const answerLength = (script: Script) => script.answer.reduce((sum, b) => sum + unitsOf(b), 0);

function blockAt(script: Script, unit: number) {
  let rest = unit;
  for (const block of script.answer) {
    rest -= unitsOf(block);
    if (rest < 0) return block;
  }
  return undefined;
}

// ── The scripted stream ────────────────────────────────────────────

type Phase = 'submitted' | 'reasoning' | 'tool-input' | 'tool-run' | 'answer' | 'done';
const ORDER: Phase[] = ['submitted', 'reasoning', 'tool-input', 'tool-run', 'answer', 'done'];

interface Run {
  script: number;
  phase: Phase;
  /** The words of the reasoning so far. */
  thought: number;
  /** The units of the answer so far: a word of text or a line of code. */
  shown: number;
  startedAt: number;
  seconds?: number;
  /** The phase in which the user pressed stop. */
  stopped?: Phase;
  rating?: 'up' | 'down';
}

type Turn =
  | { id: number; from: 'user'; text: string; files: string[]; fresh: boolean }
  | { id: number; from: 'assistant'; run: Run; fresh: boolean };

function advance(run: Run): Run {
  const script = SCRIPTS[run.script]!;
  switch (run.phase) {
    case 'submitted':
      return { ...run, phase: 'reasoning' };
    case 'reasoning':
      if (run.thought < words(script.reasoning).length) return { ...run, thought: run.thought + 1 };
      return { ...run, phase: 'tool-input', seconds: (Date.now() - run.startedAt) / 1000 };
    case 'tool-input':
      return { ...run, phase: 'tool-run' };
    case 'tool-run':
      return { ...run, phase: 'answer' };
    case 'answer':
      if (run.shown < answerLength(script)) return { ...run, shown: run.shown + 1 };
      return { ...run, phase: 'done' };
    default:
      return run;
  }
}

function delayOf(run: Run) {
  switch (run.phase) {
    case 'submitted':
      return 700;
    case 'reasoning':
      return 45;
    case 'tool-input':
      return 500;
    case 'tool-run':
      return 1100;
    default:
      return blockAt(SCRIPTS[run.script]!, run.shown)?.type === 'code' ? 70 : 32;
  }
}

function finished(script: number): Run {
  const length = answerLength(SCRIPTS[script]!);
  return { script, phase: 'done', thought: Infinity, shown: length, startedAt: 0, seconds: 4 };
}

const INITIAL: Turn[] = [
  { id: 1, from: 'user', text: SCRIPTS[0]!.prompt, files: [], fresh: false },
  { id: 2, from: 'assistant', run: finished(0), fresh: false },
];

function statusOf(turns: Turn[]): PromptInputStatus {
  const last = turns.at(-1);
  if (last?.from !== 'assistant') return 'ready';
  if (last.run.phase === 'submitted') return 'submitted';
  return last.run.phase === 'done' ? 'ready' : 'streaming';
}

function tokensOf(turns: Turn[]) {
  let total = BASE_TOKENS;
  for (const turn of turns) {
    if (turn.from === 'user') {
      total += Math.round(words(turn.text).length * 1.3) + turn.files.length * 900;
      continue;
    }
    const script = SCRIPTS[turn.run.script]!;
    total += Math.round(Math.min(turn.run.thought, words(script.reasoning).length) * 1.3);
    total += Math.round(turn.run.shown * 1.6);
    if (ORDER.indexOf(turn.run.stopped ?? turn.run.phase) > ORDER.indexOf('tool-input')) {
      total += 240;
    }
  }
  return total;
}

// ── The block ──────────────────────────────────────────────────────

export function AiChatBlock() {
  const [turns, setTurns] = useState<Turn[]>(INITIAL);
  const [files, setFiles] = useState<{ id: number; file: File }[]>([]);
  const [model, setModel] = useState('standard');
  const nextId = useRef(3);
  const chat = useRef<ChatActions>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const status = statusOf(turns);
  const last = turns.at(-1);
  const active = last?.from === 'assistant' && last.run.phase !== 'done' ? last : null;
  const maxTokens = MODELS.find((m) => m.id === model)!.maxTokens;
  const title = turns.find((turn) => turn.from === 'user')?.text || 'New chat';

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => {
      setTurns((all) =>
        all.map((turn) =>
          turn.id === active.id && turn.from === 'assistant'
            ? { ...turn, run: advance(turn.run) }
            : turn,
        ),
      );
    }, delayOf(active.run));
    return () => clearTimeout(timer);
  }, [active]);

  function reply(script: number): Turn {
    return {
      id: nextId.current++,
      from: 'assistant',
      fresh: true,
      run: { script, phase: 'submitted', thought: 0, shown: 0, startedAt: Date.now() },
    };
  }

  function send(text: string) {
    if (status !== 'ready') return;
    const match = SCRIPTS.findIndex((script) => script.prompt === text);
    const script = match === -1 ? turns.filter((t) => t.from === 'user').length % 3 : match;
    const user: Turn = {
      id: nextId.current++,
      from: 'user',
      text,
      files: files.map((item) => item.file.name),
      fresh: true,
    };
    setTurns((all) => [...all, user, reply(script)]);
    setFiles([]);
    chat.current?.scrollToEnd();
  }

  function stop() {
    setTurns((all) =>
      all.map((turn) =>
        turn.from === 'assistant' && turn.run.phase !== 'done'
          ? {
              ...turn,
              run: {
                ...turn.run,
                phase: 'done',
                stopped: turn.run.phase,
                seconds: turn.run.seconds ?? (Date.now() - turn.run.startedAt) / 1000,
              },
            }
          : turn,
      ),
    );
  }

  function retry(id: number) {
    setTurns((all) => {
      const index = all.findIndex((turn) => turn.id === id);
      const turn = all[index];
      if (turn?.from !== 'assistant') return all;
      return [...all.slice(0, index), reply(turn.run.script)];
    });
  }

  function rate(id: number, rating: 'up' | 'down', pressed: boolean) {
    setTurns((all) =>
      all.map((turn) =>
        turn.id === id && turn.from === 'assistant'
          ? { ...turn, run: { ...turn.run, rating: pressed ? rating : undefined } }
          : turn,
      ),
    );
  }

  function newChat() {
    setTurns([]);
    setFiles([]);
    textarea.current?.focus();
  }

  return (
    <div {...stylex.props(styles.shell)}>
      <header {...stylex.props(styles.header)}>
        <h1 {...stylex.props(styles.title)}>{title}</h1>
        <Menu.Root>
          <Menu.Trigger
            render={
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Model: ${MODELS.find((m) => m.id === model)!.label}`}
                sx={styles.modelTrigger}
              />
            }
          >
            {MODELS.find((m) => m.id === model)!.label}
            <ChevronDown size={14} aria-hidden="true" {...stylex.props(styles.modelIcon)} />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner align="end" sideOffset={6}>
              <Menu.Popup>
                <Menu.RadioGroup value={model} onValueChange={(value) => setModel(String(value))}>
                  {MODELS.map((option) => (
                    <Menu.RadioItem key={option.id} value={option.id}>
                      <Menu.RadioItemIndicator />
                      {option.label}
                    </Menu.RadioItem>
                  ))}
                </Menu.RadioGroup>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
        <Usage turns={turns} maxTokens={maxTokens} />
        <Tooltip.Root>
          <Tooltip.Trigger
            render={
              <IconButton variant="ghost" size="sm" aria-label="New chat" onClick={newChat} />
            }
          >
            <SquarePen size={16} aria-hidden="true" />
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner sideOffset={6}>
              <Tooltip.Popup>New chat</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </header>

      <Chat.Root actionsRef={chat} sx={styles.chat}>
        <Chat.Viewport>
          <Chat.Content streaming={status !== 'ready'} sx={styles.thread}>
            {turns.map((turn) => (
              <Chat.Item key={turn.id}>
                {turn.from === 'user' ? (
                  <Message.Root from="user" animate={turn.fresh}>
                    <Message.Content>{turn.text}</Message.Content>
                    {turn.files.length > 0 && (
                      <div {...stylex.props(styles.files)}>
                        {turn.files.map((name) => (
                          <Badge key={name} variant="outline" icon={<FileText size="1em" />}>
                            {name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </Message.Root>
                ) : (
                  <AssistantTurn
                    turn={turn}
                    busy={status !== 'ready'}
                    onRetry={() => retry(turn.id)}
                    onRate={(rating, pressed) => rate(turn.id, rating, pressed)}
                  />
                )}
              </Chat.Item>
            ))}
          </Chat.Content>
          <Chat.EmptyState
            icon={<MessageSquare size="1em" />}
            title="What can I help with?"
            description="Ask about React, the web platform, or your code."
          >
            <Suggestion.Root wrap onSelect={send} sx={styles.suggestions}>
              {SCRIPTS.map((script) => (
                <Suggestion.Item key={script.prompt}>{script.prompt}</Suggestion.Item>
              ))}
            </Suggestion.Root>
          </Chat.EmptyState>
        </Chat.Viewport>
        <Chat.ScrollButton />
      </Chat.Root>

      <div {...stylex.props(styles.composer)}>
        <PromptInput.Root
          status={status}
          onSubmit={(message, event) => {
            send(message.text.trim());
            event.currentTarget.reset();
          }}
          onFiles={(list) =>
            setFiles((current) => [
              ...current,
              ...list.map((file) => ({ id: nextId.current++, file })),
            ])
          }
        >
          {files.length > 0 && (
            <PromptInput.Attachments>
              {files.map((item) => (
                <PromptInput.Attachment
                  key={item.id}
                  name={item.file.name}
                  icon={<FileText size="1em" />}
                  onRemove={() => setFiles((current) => current.filter((f) => f.id !== item.id))}
                />
              ))}
            </PromptInput.Attachments>
          )}
          <PromptInput.Textarea ref={textarea} placeholder="Ask anything" />
          <PromptInput.Toolbar>
            <PromptInput.Tools>
              <PromptInput.AttachButton />
            </PromptInput.Tools>
            <PromptInput.Submit onStop={stop} />
          </PromptInput.Toolbar>
        </PromptInput.Root>
        <p {...stylex.props(styles.note)}>The replies in this demo come from a script.</p>
      </div>
    </div>
  );
}

function Usage({ turns, maxTokens }: { turns: Turn[]; maxTokens: number }) {
  const used = tokensOf(turns);
  const output = turns.reduce(
    (sum, turn) => (turn.from === 'assistant' ? sum + Math.round(turn.run.shown * 1.6) : sum),
    0,
  );
  return (
    <Context.Root usedTokens={used} maxTokens={maxTokens} locale="en-US">
      <Context.Trigger />
      <Context.Content align="end">
        <Context.Header />
        <Context.Body>
          <Context.Usage label="Input" tokens={used - output} cost={(used - output) * 0.000003} />
          <Context.Usage label="Output" tokens={output} cost={output * 0.000015} />
        </Context.Body>
      </Context.Content>
    </Context.Root>
  );
}

function AssistantTurn({
  turn,
  busy,
  onRetry,
  onRate,
}: {
  turn: Extract<Turn, { from: 'assistant' }>;
  busy: boolean;
  onRetry: () => void;
  onRate: (rating: 'up' | 'down', pressed: boolean) => void;
}) {
  const { run } = turn;
  const script = SCRIPTS[run.script]!;
  const reached = (phase: Phase) => ORDER.indexOf(run.stopped ?? run.phase) >= ORDER.indexOf(phase);
  const thinking = run.phase === 'submitted' || run.phase === 'reasoning';

  let toolState: ToolState = 'output-available';
  if (run.phase === 'tool-input') toolState = 'input-streaming';
  else if (run.phase === 'tool-run') toolState = 'input-available';
  else if (run.stopped === 'tool-input' || run.stopped === 'tool-run') toolState = 'output-error';

  return (
    <Message.Root from="assistant" animate={turn.fresh}>
      <Reasoning.Root streaming={thinking} duration={run.seconds}>
        <Reasoning.Trigger />
        <Reasoning.Content>
          {words(script.reasoning).slice(0, run.thought).join('')}
        </Reasoning.Content>
      </Reasoning.Root>
      {reached('tool-input') && (
        <Tool.Root state={toolState}>
          <Tool.Header name={script.tool.name} />
          <Tool.Content>
            <Tool.Input input={script.tool.input} />
            <Tool.Output
              output={toolState === 'output-available' ? script.tool.output : undefined}
              errorText="Stopped by the user."
            />
          </Tool.Content>
        </Tool.Root>
      )}
      {run.shown > 0 && (
        <Message.Content>
          <Answer blocks={script.answer} shown={run.shown} />
        </Message.Content>
      )}
      {run.phase === 'done' && !run.stopped && (
        <Sources.Root>
          <Sources.Trigger count={script.sources.length} />
          <Sources.Content>
            {script.sources.map((source) => (
              <Sources.Source key={source.href} href={source.href} title={source.title} />
            ))}
          </Sources.Content>
        </Sources.Root>
      )}
      {run.phase === 'done' && (
        <Message.Footer>
          <Message.Actions>
            <Message.CopyAction />
            <Message.Action label="Retry" disabled={busy} onClick={onRetry}>
              <RotateCcw size="1em" aria-hidden="true" />
            </Message.Action>
            <Message.Action
              label="Good response"
              pressed={run.rating === 'up'}
              onPressedChange={(pressed) => onRate('up', pressed)}
            >
              <ThumbsUp size="1em" aria-hidden="true" />
            </Message.Action>
            <Message.Action
              label="Bad response"
              pressed={run.rating === 'down'}
              onPressedChange={(pressed) => onRate('down', pressed)}
            >
              <ThumbsDown size="1em" aria-hidden="true" />
            </Message.Action>
          </Message.Actions>
          {run.stopped && <span>Stopped</span>}
        </Message.Footer>
      )}
    </Message.Root>
  );
}

// Renders the first `shown` units of the answer. A citation gets its trigger
// once its sentence is complete.
function Answer({ blocks, shown }: { blocks: Block[]; shown: number }) {
  let budget = shown;
  const out: ReactNode[] = [];
  for (const [index, block] of blocks.entries()) {
    if (budget <= 0) break;
    if (block.type === 'code') {
      const lines = block.code.split('\n').slice(0, budget);
      budget -= lines.length;
      out.push(
        <CodeBlock.Root key={index}>
          <CodeBlock.Header>
            <CodeBlock.Title>{block.title}</CodeBlock.Title>
            <CodeBlock.Actions>
              <CodeBlock.CopyButton />
            </CodeBlock.Actions>
          </CodeBlock.Header>
          <CodeBlock.Content aria-label={block.title}>{lines.join('\n')}</CodeBlock.Content>
        </CodeBlock.Root>,
      );
      continue;
    }
    const parts: ReactNode[] = [];
    for (const [part, segment] of block.segments.entries()) {
      if (budget <= 0) break;
      const all = words(segmentText(segment));
      const text = all.slice(0, budget).join('');
      budget -= all.length;
      if (typeof segment === 'string') {
        parts.push(text);
        continue;
      }
      parts.push(
        <InlineCitation.Root key={part}>
          <InlineCitation.Text>{text}</InlineCitation.Text>
          {budget >= 0 && (
            <>
              <InlineCitation.Trigger sources={segment.sources.map((source) => source.href)} />
              <InlineCitation.Card>
                {segment.sources.map((source) => (
                  <InlineCitation.Source key={source.href} href={source.href} title={source.title}>
                    {source.description}
                  </InlineCitation.Source>
                ))}
              </InlineCitation.Card>
            </>
          )}
        </InlineCitation.Root>,
      );
    }
    out.push(<p key={index}>{parts}</p>);
  }
  return out;
}
