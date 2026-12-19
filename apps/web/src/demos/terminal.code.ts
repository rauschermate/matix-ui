export const TerminalDefaultCode = `import { Terminal } from '@matixui/components/terminal';

<Terminal.Root output={output} streaming={streaming} exitCode={exitCode}>
  <Terminal.Trigger>
    <Terminal.Title>bun test</Terminal.Title>
    <Terminal.Status />
  </Terminal.Trigger>
  <Terminal.Actions>
    <Terminal.CopyButton />
  </Terminal.Actions>
  <Terminal.Content maxHeight={200} />
</Terminal.Root>`;

export const TerminalErrorCode = `<Terminal.Root output={output} exitCode={2}>
  <Terminal.Trigger>
    <Terminal.Title>bun run build</Terminal.Title>
    <Terminal.Status />
  </Terminal.Trigger>
  <Terminal.Actions>
    <Terminal.CopyButton />
  </Terminal.Actions>
  <Terminal.Content />
</Terminal.Root>`;

export const TerminalLongCode = `<Terminal.Root output={output} exitCode={0}>
  <Terminal.Trigger>
    <Terminal.Title>bun install</Terminal.Title>
    <Terminal.Status />
  </Terminal.Trigger>
  <Terminal.Actions>
    <Terminal.CopyButton />
  </Terminal.Actions>
  <Terminal.Content maxHeight={200} />
</Terminal.Root>`;
