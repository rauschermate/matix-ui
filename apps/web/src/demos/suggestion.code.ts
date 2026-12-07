export const SuggestionDefaultCode = `import { Suggestion } from '@matixui/components/suggestion';

<Suggestion.Root onSelect={(text) => send(text)}>
  <Suggestion.Item>Summarize this page</Suggestion.Item>
  <Suggestion.Item>Write a release note</Suggestion.Item>
  <Suggestion.Item>Explain the error in plain words</Suggestion.Item>
  <Suggestion.Item>Draft a reply to the customer</Suggestion.Item>
  <Suggestion.Item>Make a checklist for the launch</Suggestion.Item>
  <Suggestion.Item>Translate this into Spanish</Suggestion.Item>
</Suggestion.Root>`;

export const SuggestionWithPromptInputCode = `const [value, setValue] = useState('');
const textarea = useRef<HTMLTextAreaElement>(null);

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
    send(text);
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
</PromptInput.Root>`;

export const SuggestionWrapCode = `<Suggestion.Root wrap onSelect={send} sx={styles.center}>
  {prompts.map((text) => (
    <Suggestion.Item key={text}>{text}</Suggestion.Item>
  ))}
</Suggestion.Root>`;
