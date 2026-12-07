export const PromptInputDefaultCode = `import { PromptInput } from '@matixui/components/prompt-input';

<PromptInput.Root
  status={status}
  onFiles={addFiles}
  onSubmit={({ text }, event) => {
    send(text, files);
    event.currentTarget.reset();
    clearFiles();
  }}
>
  <PromptInput.Attachments>
    {files.map(({ id, file, preview }) => (
      <PromptInput.Attachment
        key={id}
        name={file.name}
        preview={preview}
        icon={<FileText size="1em" />}
        onRemove={() => removeFile(id)}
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
    <PromptInput.Submit onStop={stop} />
  </PromptInput.Toolbar>
</PromptInput.Root>`;

export const PromptInputStatusesCode = `<PromptInput.Root status="streaming">
  <PromptInput.Textarea placeholder="Ask anything" />
  <PromptInput.Toolbar>
    <PromptInput.Submit onStop={stop} />
  </PromptInput.Toolbar>
</PromptInput.Root>`;

export const PromptInputControlledCode = `const [value, setValue] = useState('');

<PromptInput.Root
  status={status}
  onSubmit={({ text }) => {
    send(text);
    setValue('');
  }}
>
  <PromptInput.Textarea
    placeholder="Write a message"
    value={value}
    onChange={(event) => setValue(event.target.value)}
  />
  <PromptInput.Toolbar>
    <PromptInput.Submit onStop={stop} />
  </PromptInput.Toolbar>
</PromptInput.Root>`;
