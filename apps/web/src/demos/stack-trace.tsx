'use client';

import { useState } from 'react';
import { StackTrace } from '@matixui/components/stack-trace';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';
import { styles } from './prompt-input.styles';

const frame = [layout.wFull, layout.maxW500] as const;
const stack = [layout.flex, layout.col, layout.gap3] as const;

const NODE_TRACE = `TypeError: Cannot read properties of undefined (reading 'map')
    at TodoList (/Users/me/todo/src/components/todo-list.tsx:24:19)
    at async loadTodos (/Users/me/todo/src/lib/todos.ts:41:3)
    at renderWithHooks (/Users/me/todo/node_modules/react-dom/cjs/react-dom-server.node.development.js:5662:16)
    at renderIndeterminateComponent (/Users/me/todo/node_modules/react-dom/cjs/react-dom-server.node.development.js:5735:15)
    at renderElement (/Users/me/todo/node_modules/react-dom/cjs/react-dom-server.node.development.js:5960:7)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)
    at Page (/Users/me/todo/src/app/page.tsx:8:10)
    at Module._compile (node:internal/modules/cjs/loader:1256:14)`;

export function StackTraceDefault() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div {...stylex.props(frame, stack)}>
      <StackTrace.Root
        trace={NODE_TRACE}
        defaultOpen
        onFilePathClick={(path, line, column) => setOpened(`${path}:${line}:${column}`)}
      >
        <StackTrace.Trigger />
        <StackTrace.CopyButton />
        <StackTrace.Content />
      </StackTrace.Root>
      <p {...stylex.props(styles.caption)} aria-live="polite">
        {opened ? `Opened ${opened}` : 'Select a file path to open it.'}
      </p>
    </div>
  );
}

const BROWSER_TRACE = `TypeError: items is undefined
TodoList@http://localhost:5173/src/components/todo-list.tsx:24:19
renderWithHooks@http://localhost:5173/node_modules/.vite/deps/react-dom.js:11548:26
mountIndeterminateComponent@http://localhost:5173/node_modules/.vite/deps/react-dom.js:14926:21
@http://localhost:5173/src/main.tsx:9:1`;

export function StackTraceBrowser() {
  return (
    <div {...stylex.props(frame)}>
      <StackTrace.Root trace={BROWSER_TRACE} defaultOpen>
        <StackTrace.Trigger />
        <StackTrace.CopyButton />
        <StackTrace.Content />
      </StackTrace.Root>
    </div>
  );
}
