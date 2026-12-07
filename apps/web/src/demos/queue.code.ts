export const QueueDefaultCode = `import { ArrowUp, Trash2 } from 'lucide-react';
import { Queue } from '@matixui/components/queue';

<Queue.Root>
  <Queue.Section>
    <Queue.SectionTrigger count={1}>In progress</Queue.SectionTrigger>
    <Queue.SectionContent>
      <Queue.List aria-label="In progress">
        <Queue.Item status="in-progress">
          <Queue.ItemIndicator />
          <Queue.ItemContent>Add a rate limit to the login route</Queue.ItemContent>
          <Queue.ItemDescription>5 tries per minute for each IP address</Queue.ItemDescription>
          <Queue.ItemActions>
            <Queue.ItemAction aria-label="Remove" onClick={remove}>
              <Trash2 size="1em" />
            </Queue.ItemAction>
          </Queue.ItemActions>
        </Queue.Item>
      </Queue.List>
    </Queue.SectionContent>
  </Queue.Section>
  <Queue.Section>
    <Queue.SectionTrigger count={3}>To do</Queue.SectionTrigger>
    <Queue.SectionContent>
      <Queue.List aria-label="To do">
        <Queue.Item status="pending">
          <Queue.ItemIndicator />
          <Queue.ItemContent>Write tests for the password reset email</Queue.ItemContent>
          <Queue.ItemActions>
            <Queue.ItemAction aria-label="Move up" onClick={moveUp}>
              <ArrowUp size="1em" />
            </Queue.ItemAction>
            <Queue.ItemAction aria-label="Remove" onClick={remove}>
              <Trash2 size="1em" />
            </Queue.ItemAction>
          </Queue.ItemActions>
        </Queue.Item>
        …
      </Queue.List>
    </Queue.SectionContent>
  </Queue.Section>
  <Queue.Section>
    <Queue.SectionTrigger count={2}>Completed</Queue.SectionTrigger>
    <Queue.SectionContent>
      <Queue.List aria-label="Completed">
        <Queue.Item status="completed">
          <Queue.ItemIndicator />
          <Queue.ItemContent>Read the auth middleware</Queue.ItemContent>
        </Queue.Item>
        …
      </Queue.List>
    </Queue.SectionContent>
  </Queue.Section>
</Queue.Root>`;

export const QueueStatusChangeCode = `const done = todos.filter((todo) => todo.status === 'completed');
const open = todos.filter((todo) => todo.status !== 'completed');

<Queue.Root>
  <Queue.Section>
    <Queue.SectionTrigger count={open.length}>To do</Queue.SectionTrigger>
    <Queue.SectionContent>
      <Queue.List aria-label="To do">
        {open.map((todo) => (
          <Queue.Item key={todo.id} status={todo.status}>
            <Queue.ItemIndicator />
            <Queue.ItemContent>{todo.text}</Queue.ItemContent>
            <Queue.ItemActions>
              <Queue.ItemAction aria-label="Mark as done" onClick={() => complete(todo.id)}>
                <Check size="1em" />
              </Queue.ItemAction>
            </Queue.ItemActions>
          </Queue.Item>
        ))}
      </Queue.List>
    </Queue.SectionContent>
  </Queue.Section>
  <Queue.Section>
    <Queue.SectionTrigger count={done.length}>Completed</Queue.SectionTrigger>
    <Queue.SectionContent>
      <Queue.List aria-label="Completed">
        {done.map((todo) => (
          <Queue.Item key={todo.id} status="completed">
            <Queue.ItemIndicator />
            <Queue.ItemContent>{todo.text}</Queue.ItemContent>
          </Queue.Item>
        ))}
      </Queue.List>
    </Queue.SectionContent>
  </Queue.Section>
</Queue.Root>`;
