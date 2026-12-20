export const ReasoningDefaultCode = `import { Reasoning } from '@matixui/components/reasoning';

<Reasoning.Root streaming={streaming}>
  <Reasoning.Trigger />
  <Reasoning.Content>{reasoningText}</Reasoning.Content>
</Reasoning.Root>`;

export const ReasoningDurationCode = `<Reasoning.Root streaming>
  <Reasoning.Trigger />
</Reasoning.Root>
<Reasoning.Root duration={8000}>
  <Reasoning.Trigger />
</Reasoning.Root>
<Reasoning.Root duration={95000}>
  <Reasoning.Trigger />
</Reasoning.Root>
<Reasoning.Root>
  <Reasoning.Trigger />
</Reasoning.Root>`;

export const ReasoningMaxHeightCode = `<Reasoning.Root streaming={streaming}>
  <Reasoning.Trigger />
  <Reasoning.Content maxHeight={160}>{reasoningText}</Reasoning.Content>
</Reasoning.Root>`;

export const ReasoningLabelsCode = `import { Brain } from 'lucide-react';

<Reasoning.Root duration={12000}>
  <Reasoning.Trigger
    icon={<Brain size="1em" />}
    labels={{
      thinking: 'Denkt nach',
      thought: 'Nachgedacht',
      thoughtFor: (ms) => \`\${Math.round(ms / 1000)} Sekunden nachgedacht\`,
    }}
  />
  <Reasoning.Content>{reasoningText}</Reasoning.Content>
</Reasoning.Root>`;
