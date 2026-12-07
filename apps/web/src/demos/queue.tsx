'use client';

import { useState } from 'react';
import { ArrowUp, Check, Trash2 } from 'lucide-react';
import { Queue, type QueueItemStatus } from '@matixui/components/queue';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;

interface Todo {
  id: number;
  text: string;
  description?: string;
  status: QueueItemStatus;
}

const TODOS: Todo[] = [
  {
    id: 1,
    text: 'Add a rate limit to the login route',
    description: '5 tries per minute for each IP address',
    status: 'in-progress',
  },
  { id: 2, text: 'Write tests for the password reset email', status: 'pending' },
  {
    id: 3,
    text: 'Move the session secret to an environment variable',
    description: 'It is in config.ts now',
    status: 'pending',
  },
  { id: 4, text: 'Update the API docs for /auth/refresh', status: 'pending' },
  { id: 5, text: 'Read the auth middleware', status: 'completed' },
  {
    id: 6,
    text: 'Find each route that skips the session check',
    description: '3 routes found',
    status: 'completed',
  },
];

const SECTIONS: { status: QueueItemStatus; title: string }[] = [
  { status: 'in-progress', title: 'In progress' },
  { status: 'pending', title: 'To do' },
  { status: 'completed', title: 'Completed' },
];

export function QueueDefault() {
  const [todos, setTodos] = useState(TODOS);

  const remove = (id: number) => setTodos((list) => list.filter((todo) => todo.id !== id));
  const moveUp = (id: number) =>
    setTodos((list) => {
      const index = list.findIndex((todo) => todo.id === id);
      const siblings = list.filter((todo) => todo.status === list[index].status);
      const above = list.indexOf(siblings[siblings.indexOf(list[index]) - 1]);
      if (above < 0) return list;
      const next = [...list];
      [next[above], next[index]] = [next[index], next[above]];
      return next;
    });

  return (
    <div {...stylex.props(frame)}>
      <Queue.Root>
        {SECTIONS.map(({ status, title }) => {
          const items = todos.filter((todo) => todo.status === status);
          return (
            <Queue.Section key={status}>
              <Queue.SectionTrigger count={items.length}>{title}</Queue.SectionTrigger>
              <Queue.SectionContent>
                <Queue.List aria-label={title}>
                  {items.map((todo, index) => (
                    <Queue.Item key={todo.id} status={todo.status}>
                      <Queue.ItemIndicator />
                      <Queue.ItemContent>{todo.text}</Queue.ItemContent>
                      {todo.description && (
                        <Queue.ItemDescription>{todo.description}</Queue.ItemDescription>
                      )}
                      <Queue.ItemActions>
                        {index > 0 && (
                          <Queue.ItemAction aria-label="Move up" onClick={() => moveUp(todo.id)}>
                            <ArrowUp size="1em" />
                          </Queue.ItemAction>
                        )}
                        <Queue.ItemAction aria-label="Remove" onClick={() => remove(todo.id)}>
                          <Trash2 size="1em" />
                        </Queue.ItemAction>
                      </Queue.ItemActions>
                    </Queue.Item>
                  ))}
                </Queue.List>
              </Queue.SectionContent>
            </Queue.Section>
          );
        })}
      </Queue.Root>
    </div>
  );
}

const MOVE: Todo[] = [
  { id: 1, text: 'Fix the date format in the invoice email', status: 'in-progress' },
  { id: 2, text: 'Add the VAT number to the PDF', status: 'pending' },
  { id: 3, text: 'Send a test invoice to the team', status: 'pending' },
];

export function QueueStatusChange() {
  const [todos, setTodos] = useState(MOVE);
  const current = todos.find((todo) => todo.status === 'in-progress');

  const finish = () =>
    setTodos((list) => {
      let started = false;
      return list.map((todo) => {
        if (todo.status === 'in-progress') return { ...todo, status: 'completed' };
        if (todo.status === 'pending' && !started) {
          started = true;
          return { ...todo, status: 'in-progress' };
        }
        return todo;
      });
    });

  const complete = (id: number) =>
    setTodos((list) =>
      list.map((todo) => (todo.id === id ? { ...todo, status: 'completed' } : todo)),
    );

  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap4)}>
      <Queue.Root>
        {(
          [
            ['open', 'To do'],
            ['completed', 'Completed'],
          ] as const
        ).map(([key, title]) => {
          const items = todos.filter((todo) =>
            key === 'completed' ? todo.status === 'completed' : todo.status !== 'completed',
          );
          return (
            <Queue.Section key={key}>
              <Queue.SectionTrigger count={items.length}>{title}</Queue.SectionTrigger>
              <Queue.SectionContent>
                <Queue.List aria-label={title}>
                  {items.map((todo) => (
                    <Queue.Item key={todo.id} status={todo.status}>
                      <Queue.ItemIndicator />
                      <Queue.ItemContent>{todo.text}</Queue.ItemContent>
                      {todo.status !== 'completed' && (
                        <Queue.ItemActions>
                          <Queue.ItemAction
                            aria-label="Mark as done"
                            onClick={() => complete(todo.id)}
                          >
                            <Check size="1em" />
                          </Queue.ItemAction>
                        </Queue.ItemActions>
                      )}
                    </Queue.Item>
                  ))}
                </Queue.List>
              </Queue.SectionContent>
            </Queue.Section>
          );
        })}
      </Queue.Root>
      <div {...stylex.props(layout.flex, layout.gap2)}>
        <Button variant="outline" size="xs" onClick={finish} disabled={!current}>
          Finish the current item
        </Button>
        <Button variant="ghost" size="xs" onClick={() => setTodos(MOVE)}>
          Reset
        </Button>
      </div>
    </div>
  );
}
