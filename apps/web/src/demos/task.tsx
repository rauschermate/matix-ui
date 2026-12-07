'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Task } from '@matixui/components/task';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;

const STEPS: { running: ReactNode; done: ReactNode }[] = [
  {
    running: (
      <>
        Reading <Task.ItemFile>package.json</Task.ItemFile>
      </>
    ),
    done: (
      <>
        Read <Task.ItemFile>package.json</Task.ItemFile>
      </>
    ),
  },
  { running: 'Searching for “useChat”', done: 'Searched for “useChat”: 4 files' },
  {
    running: (
      <>
        Reading <Task.ItemFile>src/hooks/use-chat.ts</Task.ItemFile>
      </>
    ),
    done: (
      <>
        Read <Task.ItemFile>src/hooks/use-chat.ts</Task.ItemFile>
      </>
    ),
  },
  {
    running: (
      <>
        Editing <Task.ItemFile>src/app/chat/page.tsx</Task.ItemFile>
      </>
    ),
    done: (
      <>
        Edited <Task.ItemFile>src/app/chat/page.tsx</Task.ItemFile>
      </>
    ),
  },
];

export function TaskDefault() {
  const [step, setStep] = useState(0);
  const done = step >= STEPS.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setStep((s) => s + 1), 1400);
    return () => clearTimeout(timer);
  }, [step, done]);

  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap4)}>
      <Task.Root status={done ? 'done' : 'running'}>
        <Task.Trigger
          title={done ? 'Moved the chat page to the new hook' : 'Moving the chat page'}
        />
        <Task.Content>
          {STEPS.slice(0, step + 1).map((item, index) => (
            <Task.Item key={index} status={index < step ? 'done' : 'running'}>
              {index < step ? item.done : item.running}
            </Task.Item>
          ))}
        </Task.Content>
      </Task.Root>
      <div>
        <Button variant="outline" size="xs" onClick={() => setStep(0)} disabled={!done}>
          Run again
        </Button>
      </div>
    </div>
  );
}

export function TaskError() {
  return (
    <div {...stylex.props(frame)}>
      <Task.Root status="error" defaultOpen>
        <Task.Trigger title="Could not run the migration" />
        <Task.Content>
          <Task.Item status="done">
            Read <Task.ItemFile>prisma/schema.prisma</Task.ItemFile>
          </Task.Item>
          <Task.Item status="done">Created the migration “add_user_roles”</Task.Item>
          <Task.Item status="error">
            Ran <Task.ItemFile>prisma migrate dev</Task.ItemFile>: the database is not reachable
          </Task.Item>
        </Task.Content>
      </Task.Root>
    </div>
  );
}

export function TaskStates() {
  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap3)}>
      <Task.Root status="pending">
        <Task.Trigger title="Update the docs" />
      </Task.Root>
      <Task.Root status="done">
        <Task.Trigger title="Found 3 tests that fail" />
        <Task.Content>
          <Task.Item status="done">Ran the test suite</Task.Item>
        </Task.Content>
      </Task.Root>
      <Task.Root status="error">
        <Task.Trigger title="Could not reach the registry" />
      </Task.Root>
    </div>
  );
}
