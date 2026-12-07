export const ReasoningDefaultCode = `import { Reasoning } from '@matixui/components/reasoning';

<Reasoning.Root streaming={streaming} duration={duration}>
  <Reasoning.Trigger />
  <Reasoning.Content>{reasoningText}</Reasoning.Content>
</Reasoning.Root>`;

export const ReasoningDurationCode = `<Reasoning.Root streaming>
  <Reasoning.Trigger />
</Reasoning.Root>
<Reasoning.Root duration={8}>
  <Reasoning.Trigger />
</Reasoning.Root>
<Reasoning.Root duration={95}>
  <Reasoning.Trigger />
</Reasoning.Root>
<Reasoning.Root>
  <Reasoning.Trigger />
</Reasoning.Root>`;

export const ReasoningMaxHeightCode = `<Reasoning.Root streaming={streaming} duration={duration}>
  <Reasoning.Trigger />
  <Reasoning.Content maxHeight={160}>{reasoningText}</Reasoning.Content>
</Reasoning.Root>`;

export const ReasoningLabelsCode = `import { Brain } from 'lucide-react';

<Reasoning.Root duration={12}>
  <Reasoning.Trigger
    icon={<Brain size="1em" />}
    labels={{
      thinking: 'Denkt nach',
      thought: 'Nachgedacht',
      thoughtFor: (seconds) => \`\${Math.round(seconds)} Sekunden nachgedacht\`,
    }}
  />
  <Reasoning.Content>{reasoningText}</Reasoning.Content>
</Reasoning.Root>`;
