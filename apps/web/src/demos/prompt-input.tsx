'use client';

import { useEffect, useRef, useState } from 'react';
import { FileText, Globe } from 'lucide-react';
import { PromptInput, type PromptInputStatus } from '@matixui/components/prompt-input';
import { Toggle } from '@matixui/components/toggle';
import * as stylex from '@stylexjs/stylex';
import { styles } from './prompt-input.styles';

interface Attached {
  id: string;
  file: File;
  preview?: string;
}

// The demos have no model behind them: a reply "streams" for two seconds.
function useReply() {
  const [status, setStatus] = useState<PromptInputStatus>('ready');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = () => {
    for (const timer of timers.current) clearTimeout(timer);
    timers.current = [];
  };
  useEffect(() => clear, []);

  return {
    status,
    send() {
      clear();
      setStatus('submitted');
      timers.current.push(
        setTimeout(() => setStatus('streaming'), 800),
        setTimeout(() => setStatus('ready'), 2800),
      );
    },
    stop() {
      clear();
      setStatus('ready');
    },
  };
}

function useFiles(initial: File[] = []) {
  const [files, setFiles] = useState<Attached[]>(() =>
    initial.map((file) => ({ id: crypto.randomUUID(), file })),
  );
  return {
    files,
    add(list: File[]) {
      setFiles((current) => [
        ...current,
        ...list.map((file) => ({
          id: crypto.randomUUID(),
          file,
          preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        })),
      ]);
    },
    remove(id: string) {
      setFiles((current) => {
        const gone = current.find((item) => item.id === id);
        if (gone?.preview) URL.revokeObjectURL(gone.preview);
        return current.filter((item) => item.id !== id);
      });
    },
    clear() {
      setFiles([]);
    },
  };
}

const brief = new File(['# Brief'], 'launch-brief.pdf', { type: 'application/pdf' });

export function PromptInputDefault() {
  const reply = useReply();
  const files = useFiles([brief]);

  return (
    <div {...stylex.props(styles.frame)}>
      <PromptInput.Root
        status={reply.status}
        onFiles={files.add}
        onSubmit={(_message, event) => {
          event.currentTarget.reset();
          files.clear();
          reply.send();
        }}
      >
        <PromptInput.Attachments>
          {files.files.map(({ id, file, preview }) => (
            <PromptInput.Attachment
              key={id}
              name={file.name}
              preview={preview}
              icon={<FileText size="1em" />}
              onRemove={() => files.remove(id)}
            />
          ))}
        </PromptInput.Attachments>
        <PromptInput.Textarea placeholder="Ask anything" />
        <PromptInput.Toolbar>
          <PromptInput.Tools>
            <PromptInput.AttachButton accept="image/*,.pdf,.txt,.md" />
            <Toggle size="sm" aria-label="Search the web">
              <Globe size="1em" /> Search
            </Toggle>
          </PromptInput.Tools>
          <PromptInput.Submit onStop={reply.stop} />
        </PromptInput.Toolbar>
      </PromptInput.Root>
    </div>
  );
}

const statuses: { status: PromptInputStatus; text: string }[] = [
  { status: 'ready', text: 'ready: Enter and the arrow send the message.' },
  { status: 'submitted', text: 'submitted: the message is on its way. Nothing sends.' },
  { status: 'streaming', text: 'streaming: the stop button calls onStop.' },
  { status: 'error', text: 'error: the input is ready again, so the user can retry.' },
];

export function PromptInputStatuses() {
  return (
    <div {...stylex.props(styles.frame)}>
      {statuses.map(({ status, text }) => (
        <div key={status}>
          <PromptInput.Root status={status}>
            <PromptInput.Textarea placeholder="Ask anything" />
            <PromptInput.Toolbar>
              <PromptInput.Submit onStop={() => {}} />
            </PromptInput.Toolbar>
          </PromptInput.Root>
          <p {...stylex.props(styles.caption)}>{text}</p>
        </div>
      ))}
    </div>
  );
}

export function PromptInputControlled() {
  const [value, setValue] = useState('');
  const [sent, setSent] = useState<string[]>([]);
  const reply = useReply();

  return (
    <div {...stylex.props(styles.frame)}>
      <PromptInput.Root
        status={reply.status}
        onSubmit={({ text }) => {
          setSent((list) => [...list, text]);
          setValue('');
          reply.send();
        }}
      >
        <PromptInput.Textarea
          placeholder="Write a message"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <PromptInput.Toolbar>
          <PromptInput.Submit onStop={reply.stop} />
        </PromptInput.Toolbar>
      </PromptInput.Root>
      <p {...stylex.props(styles.caption)} aria-live="polite">
        {sent.length === 0 ? 'Nothing sent yet.' : `Sent: ${sent[sent.length - 1]}`}
      </p>
    </div>
  );
}
