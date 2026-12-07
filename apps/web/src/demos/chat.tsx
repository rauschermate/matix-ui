'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageSquare } from 'lucide-react';
import { Chat } from '@matixui/components/chat';
import { Button } from '@matixui/components/button';
import { Input } from '@matixui/components/input';
import * as stylex from '@stylexjs/stylex';
import { styles } from './chat.styles';

interface Turn {
  id: number;
  from: 'user' | 'assistant';
  text: string;
}

const HISTORY: Turn[] = [
  { id: 1, from: 'user', text: 'What does a design token do?' },
  {
    id: 2,
    from: 'assistant',
    text: 'A design token stores one design decision, such as a color or a space, under a name. Components read the name, not the value.\n\nA theme changes the value, and each component that reads the token follows.',
  },
  { id: 3, from: 'user', text: 'Why not use the raw values?' },
  {
    id: 4,
    from: 'assistant',
    text: 'A raw value is the same in each theme and in dark mode. A token can change with the theme, so one component works in all of them.',
  },
  { id: 5, from: 'user', text: 'Can a theme change the spacing too?' },
  {
    id: 6,
    from: 'assistant',
    text: 'Yes. Spacing is a token like the others. Most themes keep it, because a change of the spacing moves each layout on the page.',
  },
];

const QUESTION = 'How do I add a new theme?';

const REPLY =
  'Start from the default theme and change only the tokens that differ. Most themes change the colors, the radii, and the shadows, and keep the spacing and the type scale.\n\nPut the theme in its own file and give it a name. The provider reads the name from the root element, so a switch of the theme needs no new render of the page.\n\nThen open each component page in the new theme and in dark mode. Look for text with low contrast, borders that disappear, and focus rings that are hard to see. Fix each one in the tokens, not in the component.\n\nAt the end, run the visual tests, so a later change cannot break the theme without a failed check.';

// Each word arrives in a render of this part only. Chat does not render
// again, and the follow still keeps the end in view.
function StreamedText({ text, onDone }: { text: string; onDone: () => void }) {
  const words = text.split(' ');
  const [count, setCount] = useState(0);
  const done = useRef(onDone);

  useEffect(() => {
    if (count >= words.length) {
      done.current();
      return;
    }
    const timer = setTimeout(() => setCount((n) => n + 1), 45);
    return () => clearTimeout(timer);
  }, [count, words.length]);

  return <Paragraphs text={words.slice(0, count).join(' ')} />;
}

function Paragraphs({ text }: { text: string }) {
  return text.split('\n\n').map((paragraph, i) => (
    <p key={i} {...stylex.props(styles.paragraph)}>
      {paragraph}
    </p>
  ));
}

function TurnView({ turn }: { turn: Turn }) {
  return (
    <Chat.Item sx={turn.from === 'user' ? styles.user : styles.assistant}>
      <Paragraphs text={turn.text} />
    </Chat.Item>
  );
}

function StreamingThread({ autoScroll }: { autoScroll?: boolean }) {
  const [run, setRun] = useState(0);
  const [streaming, setStreaming] = useState(false);

  return (
    <div {...stylex.props(styles.stack)}>
      <Chat.Root autoScroll={autoScroll} sx={styles.frame}>
        <Chat.Viewport>
          <Chat.Content streaming={streaming}>
            {HISTORY.map((turn) => (
              <TurnView key={turn.id} turn={turn} />
            ))}
            {run > 0 && (
              <>
                <Chat.Item sx={styles.user}>{QUESTION}</Chat.Item>
                <Chat.Item sx={styles.assistant}>
                  <StreamedText key={run} text={REPLY} onDone={() => setStreaming(false)} />
                </Chat.Item>
              </>
            )}
          </Chat.Content>
        </Chat.Viewport>
        <Chat.ScrollButton />
      </Chat.Root>
      <div {...stylex.props(styles.actions)}>
        <Button
          variant="outline"
          size="sm"
          disabled={streaming}
          onClick={() => {
            setStreaming(true);
            setRun((n) => n + 1);
          }}
        >
          {run === 0 ? 'Send a question' : 'Replay'}
        </Button>
      </div>
    </div>
  );
}

export function ChatDefault() {
  return <StreamingThread />;
}

export function ChatNoAutoScroll() {
  return <StreamingThread autoScroll={false} />;
}

const SUGGESTIONS = ['What does a design token do?', 'How do I add a new theme?'];

export function ChatEmpty() {
  const [turns, setTurns] = useState<Turn[]>([]);

  return (
    <div {...stylex.props(styles.stack)}>
      <Chat.Root sx={styles.frame}>
        <Chat.Viewport>
          <Chat.Content>
            {turns.map((turn) => (
              <TurnView key={turn.id} turn={turn} />
            ))}
          </Chat.Content>
          <Chat.EmptyState
            icon={<MessageSquare size="1em" />}
            title="Start a conversation"
            description="Ask about tokens, themes, or components. The answers stay in this thread."
          >
            <div {...stylex.props(styles.suggestions)}>
              {SUGGESTIONS.map((text) => (
                <Button
                  key={text}
                  variant="outline"
                  size="sm"
                  onClick={() => setTurns([{ id: 1, from: 'user', text }])}
                >
                  {text}
                </Button>
              ))}
            </div>
          </Chat.EmptyState>
        </Chat.Viewport>
      </Chat.Root>
      <div {...stylex.props(styles.actions)}>
        <Button
          variant="outline"
          size="sm"
          disabled={turns.length === 0}
          onClick={() => setTurns([])}
        >
          Clear the thread
        </Button>
      </div>
    </div>
  );
}

export function ChatLayout() {
  const [turns, setTurns] = useState<Turn[]>(HISTORY.slice(0, 2));
  const [draft, setDraft] = useState('');
  const [streamId, setStreamId] = useState<number | null>(null);

  function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || streamId !== null) return;
    const id = turns.length + 1;
    setTurns([...turns, { id, from: 'user', text }]);
    setStreamId(id + 1);
    setDraft('');
  }

  return (
    <div {...stylex.props(styles.panel)}>
      <div {...stylex.props(styles.panelHeader)}>Support</div>
      <Chat.Root sx={styles.chat}>
        <Chat.Viewport>
          <Chat.Content streaming={streamId !== null}>
            {turns.map((turn) => (
              <TurnView key={turn.id} turn={turn} />
            ))}
            {streamId !== null && (
              <Chat.Item sx={styles.assistant}>
                <StreamedText
                  text={REPLY}
                  onDone={() => {
                    setTurns((all) => [...all, { id: streamId, from: 'assistant', text: REPLY }]);
                    setStreamId(null);
                  }}
                />
              </Chat.Item>
            )}
          </Chat.Content>
        </Chat.Viewport>
        <Chat.ScrollButton />
      </Chat.Root>
      <form onSubmit={send} {...stylex.props(styles.composer)}>
        <Input
          aria-label="Message"
          placeholder="Write a message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          sx={styles.grow}
        />
        <Button type="submit" size="sm" disabled={streamId !== null || !draft.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}
