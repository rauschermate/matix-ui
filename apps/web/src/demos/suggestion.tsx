'use client';

import { useRef, useState } from 'react';
import { PromptInput } from '@matixui/components/prompt-input';
import { Suggestion } from '@matixui/components/suggestion';
import * as stylex from '@stylexjs/stylex';
import { styles } from './prompt-input.styles';

const prompts = [
  'Summarize this page',
  'Write a release note',
  'Explain the error in plain words',
  'Draft a reply to the customer',
  'Make a checklist for the launch',
  'Translate this into Spanish',
];

export function SuggestionDefault() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div {...stylex.props(styles.frame)}>
      <Suggestion.Root onSelect={setPicked}>
        {prompts.map((text) => (
          <Suggestion.Item key={text}>{text}</Suggestion.Item>
        ))}
      </Suggestion.Root>
      <p {...stylex.props(styles.caption)} aria-live="polite">
        {picked ? `Picked: ${picked}` : 'Pick a suggestion.'}
      </p>
    </div>
  );
}

export function SuggestionWithPromptInput() {
  const [value, setValue] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  return (
    <div {...stylex.props(styles.frame)}>
      <Suggestion.Root
        onSelect={(text) => {
          setValue(text);
          textarea.current?.focus();
        }}
      >
        {prompts.map((text) => (
          <Suggestion.Item key={text}>{text}</Suggestion.Item>
        ))}
      </Suggestion.Root>
      <PromptInput.Root
        onSubmit={({ text }) => {
          setSent(text);
          setValue('');
        }}
      >
        <PromptInput.Textarea
          ref={textarea}
          placeholder="Ask anything"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <PromptInput.Toolbar>
          <PromptInput.Submit />
        </PromptInput.Toolbar>
      </PromptInput.Root>
      <p {...stylex.props(styles.caption)} aria-live="polite">
        {sent ? `Sent: ${sent}` : 'A click fills the prompt. Enter sends it.'}
      </p>
    </div>
  );
}

export function SuggestionWrap() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div {...stylex.props(styles.frame)}>
      <Suggestion.Root wrap onSelect={setPicked} sx={styles.center}>
        {prompts.map((text) => (
          <Suggestion.Item key={text}>{text}</Suggestion.Item>
        ))}
      </Suggestion.Root>
      <p {...stylex.props(styles.caption)} aria-live="polite">
        {picked ? `Picked: ${picked}` : 'Pick a suggestion.'}
      </p>
    </div>
  );
}
