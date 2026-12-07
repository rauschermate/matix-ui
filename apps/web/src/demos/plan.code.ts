export const PlanDefaultCode = `import { Plan } from '@matixui/components/plan';

<Plan.Root completed={2} total={5}>
  <Plan.Header>
    <Plan.Title>Add dark mode to the settings page</Plan.Title>
    <Plan.Description>Five steps. The theme tokens exist already.</Plan.Description>
    <Plan.Trigger />
  </Plan.Header>
  <Plan.Content>
    <Plan.Step status="done" label="Read the theme tokens" />
    <Plan.Step
      status="done"
      label="Add a theme switch"
      description="A Select with Light, Dark, and System"
    />
    <Plan.Step status="running" label="Save the choice in local storage" />
    <Plan.Step status="pending" label="Read the system setting on first load" />
    <Plan.Step status="pending" label="Test both themes in the browser" />
  </Plan.Content>
  <Plan.Footer>
    <Plan.Action variant="ghost">Stop</Plan.Action>
    <Plan.Action variant="outline">Edit plan</Plan.Action>
  </Plan.Footer>
</Plan.Root>`;

export const PlanStreamingCode = `<Plan.Root streaming={streaming}>
  <Plan.Header>
    <Plan.Title>{streaming ? 'Planning the API client' : 'Replace the fetch helper'}</Plan.Title>
    <Plan.Description>{description}</Plan.Description>
    <Plan.Trigger />
  </Plan.Header>
  <Plan.Content>
    {steps.map((label) => (
      <Plan.Step key={label} status="pending" label={label} />
    ))}
  </Plan.Content>
  <Plan.Footer>
    <Plan.Action variant="outline" disabled={streaming}>Edit plan</Plan.Action>
    <Plan.Action disabled={streaming}>Start</Plan.Action>
  </Plan.Footer>
</Plan.Root>`;

export const PlanStatesCode = `<Plan.Root completed={2} total={5}>
  <Plan.Header>
    <Plan.Title>Release version 2.4</Plan.Title>
    <Plan.Description>Stopped at the deploy.</Plan.Description>
    <Plan.Trigger />
  </Plan.Header>
  <Plan.Content>
    <Plan.Step status="done" label="Bump the version" />
    <Plan.Step status="done" label="Write the changelog" />
    <Plan.Step status="skipped" label="Update the screenshots" description="No UI change" />
    <Plan.Step
      status="error"
      label="Deploy to staging"
      description="The health check timed out after 60 seconds"
    />
    <Plan.Step status="pending" label="Tag the release" />
  </Plan.Content>
  <Plan.Footer>
    <Plan.Action variant="outline">Skip the deploy</Plan.Action>
    <Plan.Action>Try again</Plan.Action>
  </Plan.Footer>
</Plan.Root>`;

export const PlanLabelsCode = `<Plan.Root
  completed={1}
  total={3}
  defaultOpen={false}
  labels={{ progress: (done, total) => \`\${done} von \${total} erledigt\` }}
>
  <Plan.Header>
    <Plan.Title>Rechnungen exportieren</Plan.Title>
    <Plan.Description>Drei Schritte</Plan.Description>
    <Plan.Trigger aria-label="Schritte" />
  </Plan.Header>
  <Plan.Content>
    <Plan.Step status="done" label="Daten lesen" labels={{ done: 'Erledigt' }} />
    <Plan.Step status="running" label="CSV schreiben" labels={{ running: 'Läuft' }} />
    <Plan.Step status="pending" label="Datei senden" labels={{ pending: 'Offen' }} />
  </Plan.Content>
</Plan.Root>`;
