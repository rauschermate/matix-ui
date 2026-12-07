export const CheckpointDefaultCode = `import { Checkpoint } from '@matixui/components/checkpoint';

<Checkpoint.Root>
  <Checkpoint.Icon />
  <Checkpoint.Trigger />
</Checkpoint.Root>`;

export const CheckpointThreadCode = `const [restored, setRestored] = useState(false);

<Message.Root from="user">…</Message.Root>
<Message.Root from="assistant">…</Message.Root>
<Checkpoint.Root>
  <Checkpoint.Icon />
  <Checkpoint.Trigger
    tooltip="Restores the files and the thread to this point"
    onClick={() => setRestored(true)}
  />
  <Checkpoint.Label>2 min ago</Checkpoint.Label>
</Checkpoint.Root>
{!restored && (
  <>
    <Message.Root from="user">…</Message.Root>
    <Message.Root from="assistant">…</Message.Root>
  </>
)}`;
