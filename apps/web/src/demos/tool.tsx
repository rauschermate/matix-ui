'use client';

import { useEffect, useState } from 'react';
import { Tool, type ToolState } from '@matixui/components/tool';
import { Confirmation, type ConfirmationState } from '@matixui/components/confirmation';
import { Badge } from '@matixui/components/badge';
import { Button } from '@matixui/components/button';
import { Card } from '@matixui/components/card';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;
const stack = [layout.flex, layout.col, layout.gap4] as const;

export function ToolDefault() {
  return (
    <div {...stylex.props(frame)}>
      <Tool.Root state="output-available">
        <Tool.Trigger name="get_weather" />
        <Tool.Content>
          <Tool.Input input={{ city: 'Lisbon', days: 3 }} />
          <Tool.Output output={{ high: 21, low: 14, sky: 'sunny' }} />
        </Tool.Content>
      </Tool.Root>
    </div>
  );
}

const STATES: ToolState[] = [
  'input-streaming',
  'input-available',
  'approval-requested',
  'output-available',
  'output-error',
  'output-denied',
];

export function ToolStates() {
  return (
    <div {...stylex.props(frame, stack)}>
      {STATES.map((state) => (
        <Tool.Root key={state} state={state} defaultOpen={false}>
          <Tool.Trigger name="search_flights" />
          <Tool.Content>
            <Tool.Input input={{ from: 'LIS', to: 'BER' }} />
          </Tool.Content>
        </Tool.Root>
      ))}
    </div>
  );
}

export function ToolTitle() {
  return (
    <div {...stylex.props(frame)}>
      <Tool.Root state="output-available">
        <Tool.Trigger name="web_search" title="Searched the web" />
        <Tool.Content>
          <Tool.Input input={{ query: 'train times Lisbon to Porto' }} />
          <Tool.Output output="Found 8 results." />
        </Tool.Content>
      </Tool.Root>
    </div>
  );
}

export function ToolError() {
  return (
    <div {...stylex.props(frame)}>
      <Tool.Root state="output-error" defaultOpen>
        <Tool.Trigger name="get_weather" />
        <Tool.Content>
          <Tool.Input input={{ city: 'Atlantis' }} />
          <Tool.Output errorText="No city with this name." />
        </Tool.Content>
      </Tool.Root>
    </div>
  );
}

const FORECAST = [
  { day: 'Monday', high: 21, low: 14, sky: 'Sunny' },
  { day: 'Tuesday', high: 23, low: 15, sky: 'Sunny' },
  { day: 'Wednesday', high: 19, low: 13, sky: 'Rain' },
];

export function ToolCustomOutput() {
  return (
    <div {...stylex.props(frame)}>
      <Tool.Root state="output-available" defaultOpen>
        <Tool.Trigger name="get_forecast" />
        <Tool.Content>
          <Tool.Input input={{ city: 'Lisbon', days: 3 }} />
          <Tool.Output>
            <Card>
              <Card.Body>
                <div {...stylex.props(layout.flex, layout.col, layout.gap2)}>
                  {FORECAST.map((row) => (
                    <div
                      key={row.day}
                      {...stylex.props(layout.flex, layout.items_center, layout.gap3)}
                    >
                      <span {...stylex.props(layout.grow)}>{row.day}</span>
                      <span>
                        {row.high}° / {row.low}°
                      </span>
                      <Badge variant={row.sky === 'Rain' ? 'info' : 'warning'} size="sm">
                        {row.sky}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Tool.Output>
        </Tool.Content>
      </Tool.Root>
    </div>
  );
}

const RUN: { state: ToolState; input?: unknown; output?: unknown; ms: number }[] = [
  { state: 'input-streaming', input: { from: 'LIS' }, ms: 1200 },
  { state: 'input-streaming', input: { from: 'LIS', to: 'BER' }, ms: 1000 },
  { state: 'input-available', input: { from: 'LIS', to: 'BER', date: '2026-12-20' }, ms: 1800 },
  {
    state: 'output-available',
    input: { from: 'LIS', to: 'BER', date: '2026-12-20' },
    output: { flights: [{ number: 'TP 538', departs: '07:05', price: 129 }] },
    ms: 0,
  },
];

export function ToolLive() {
  const [step, setStep] = useState(0);
  const current = RUN[step];

  useEffect(() => {
    if (current.ms === 0) return;
    const timer = setTimeout(() => setStep((s) => s + 1), current.ms);
    return () => clearTimeout(timer);
  }, [current]);

  return (
    <div {...stylex.props(frame, stack)}>
      <Tool.Root state={current.state} defaultOpen>
        <Tool.Trigger name="search_flights" />
        <Tool.Content>
          <Tool.Input input={current.input} />
          <Tool.Output output={current.output} />
        </Tool.Content>
      </Tool.Root>
      <div>
        <Button variant="outline" size="xs" onClick={() => setStep(0)} disabled={current.ms > 0}>
          Run again
        </Button>
      </div>
    </div>
  );
}

const DELETE_INPUT = { paths: ['build/', 'dist/', '.cache/'] };

export function ToolApproval() {
  const [state, setState] = useState<ToolState>('approval-requested');
  const [decision, setDecision] = useState<ConfirmationState>('approval-requested');

  useEffect(() => {
    if (state !== 'input-available') return;
    const timer = setTimeout(() => setState('output-available'), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  function decide(approved: boolean) {
    setDecision(approved ? 'approved' : 'denied');
    setState(approved ? 'input-available' : 'output-denied');
  }

  function reset() {
    setDecision('approval-requested');
    setState('approval-requested');
  }

  return (
    <div {...stylex.props(frame, stack)}>
      <Tool.Root state={state}>
        <Tool.Trigger name="delete_files" />
        <Tool.Content>
          <Tool.Input input={DELETE_INPUT} />
          <Confirmation.Root state={decision}>
            <Confirmation.Title>Delete 3 folders?</Confirmation.Title>
            <Confirmation.Request>
              The agent wants to remove the build output. You cannot undo this.
            </Confirmation.Request>
            <Confirmation.Accepted>You approved this.</Confirmation.Accepted>
            <Confirmation.Rejected>
              You denied this. The agent did not delete anything.
            </Confirmation.Rejected>
            <Confirmation.Actions>
              <Confirmation.Action onClick={() => decide(false)}>Deny</Confirmation.Action>
              <Confirmation.Action variant="solid" onClick={() => decide(true)}>
                Approve
              </Confirmation.Action>
            </Confirmation.Actions>
          </Confirmation.Root>
          <Tool.Output output={state === 'output-available' ? { deleted: 3 } : undefined} />
        </Tool.Content>
      </Tool.Root>
      <div>
        <Button
          variant="outline"
          size="xs"
          onClick={reset}
          disabled={decision === 'approval-requested'}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
