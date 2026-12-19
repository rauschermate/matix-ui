export const StackTraceDefaultCode = `import { StackTrace } from '@matixui/components/stack-trace';

<StackTrace.Root
  trace={error.stack}
  defaultOpen
  onFilePathClick={(path, line, column) => openInEditor(path, line, column)}
>
  <StackTrace.Trigger />
  <StackTrace.CopyButton />
  <StackTrace.Content />
</StackTrace.Root>`;

export const StackTraceBrowserCode = `const trace = \`TypeError: items is undefined
TodoList@http://localhost:5173/src/components/todo-list.tsx:24:19
renderWithHooks@http://localhost:5173/node_modules/.vite/deps/react-dom.js:11548:26
mountIndeterminateComponent@http://localhost:5173/node_modules/.vite/deps/react-dom.js:14926:21
@http://localhost:5173/src/main.tsx:9:1\`;

<StackTrace.Root trace={trace} defaultOpen>
  <StackTrace.Trigger />
  <StackTrace.CopyButton />
  <StackTrace.Content />
</StackTrace.Root>`;
