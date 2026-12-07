'use client';

import { useEffect, useState } from 'react';
import { Plan } from '@matixui/components/plan';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;

export function PlanDefault() {
  return (
    <div {...stylex.props(frame)}>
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
      </Plan.Root>
    </div>
  );
}

const STEPS = [
  'Find each call to the old fetch helper',
  'Write a typed client for the orders API',
  'Move the calls to the new client',
  'Delete the old helper',
  'Run the type check and the tests',
];

export function PlanStreaming() {
  const [count, setCount] = useState(0);
  const streaming = count < STEPS.length;

  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setCount((c) => c + 1), 900);
    return () => clearTimeout(timer);
  }, [count, streaming]);

  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap4)}>
      <Plan.Root streaming={streaming}>
        <Plan.Header>
          <Plan.Title>
            {streaming ? 'Planning the API client' : 'Replace the fetch helper'}
          </Plan.Title>
          <Plan.Description>
            {streaming
              ? 'Reading the code that calls the orders API'
              : `${STEPS.length} steps in 12 files. Nothing runs until you start.`}
          </Plan.Description>
          <Plan.Trigger />
        </Plan.Header>
        <Plan.Content>
          {STEPS.slice(0, count).map((label) => (
            <Plan.Step key={label} status="pending" label={label} />
          ))}
        </Plan.Content>
        <Plan.Footer>
          <Plan.Action variant="outline" disabled={streaming}>
            Edit plan
          </Plan.Action>
          <Plan.Action disabled={streaming}>Start</Plan.Action>
        </Plan.Footer>
      </Plan.Root>
      <div>
        <Button variant="outline" size="xs" onClick={() => setCount(0)} disabled={streaming}>
          Stream again
        </Button>
      </div>
    </div>
  );
}

export function PlanStates() {
  return (
    <div {...stylex.props(frame)}>
      <Plan.Root completed={2} total={5}>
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
      </Plan.Root>
    </div>
  );
}

export function PlanLabels() {
  return (
    <div {...stylex.props(frame)}>
      <Plan.Root
        completed={1}
        total={3}
        defaultOpen={false}
        labels={{ progress: (done, total) => `${done} von ${total} erledigt` }}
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
      </Plan.Root>
    </div>
  );
}
