export const TaskDefaultCode = `import { Task } from '@matixui/components/task';

<Task.Root status="running">
  <Task.Trigger title="Moving the chat page" />
  <Task.Content>
    <Task.Item status="done">
      Read <Task.ItemFile>package.json</Task.ItemFile>
    </Task.Item>
    <Task.Item status="done">Searched for “useChat”: 4 files</Task.Item>
    <Task.Item status="running">
      Reading <Task.ItemFile>src/hooks/use-chat.ts</Task.ItemFile>
    </Task.Item>
  </Task.Content>
</Task.Root>`;

export const TaskErrorCode = `<Task.Root status="error" defaultOpen>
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
</Task.Root>`;

export const TaskStatesCode = `<Task.Root status="pending">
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
</Task.Root>`;
