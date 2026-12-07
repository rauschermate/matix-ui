'use client';

import { useEffect, useState } from 'react';
import { Subagent, type SubagentStatus } from '@matixui/components/subagent';
import { Tool } from '@matixui/components/tool';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;

const TASK =
  'Find the three most cited papers on tide prediction since 2020. Return the title, the year, and one sentence on the method of each.';

const RESULT = `1. Deep tide models (2021): a neural network learns the harmonic constants.
2. Tides from satellite data (2022): altimetry fills gaps between gauges.
3. Coastal tide forecasts (2024): a hybrid of physics and learned residuals.`;

const CALLS: { name: string; detail: string }[] = [
  { name: 'web_search', detail: 'tide prediction papers 2020' },
  { name: 'read_page', detail: 'scholar.example.org/tides' },
  { name: 'read_page', detail: 'journals.example.org/ocean/2022' },
  { name: 'rank_results', detail: '9 candidates' },
];

export function SubagentDefault() {
  return (
    <div {...stylex.props(frame)}>
      <Subagent.Root status="done" defaultOpen>
        <Subagent.Header name="Research agent" model="small" duration="Ran for 14 seconds" />
        <Subagent.Content>
          <Subagent.Instructions>{TASK}</Subagent.Instructions>
          <Subagent.Tools>
            {CALLS.map((call, index) => (
              <Subagent.Tool key={index} name={call.name} status="done">
                {call.detail}
              </Subagent.Tool>
            ))}
          </Subagent.Tools>
          <Subagent.Output output={RESULT} />
        </Subagent.Content>
      </Subagent.Root>
    </div>
  );
}

export function SubagentLive() {
  const [step, setStep] = useState(0);
  const finished = step > CALLS.length;
  const status: SubagentStatus = step === 0 ? 'pending' : finished ? 'done' : 'running';

  useEffect(() => {
    if (finished) return;
    const timer = setTimeout(() => setStep((s) => s + 1), step === 0 ? 800 : 1400);
    return () => clearTimeout(timer);
  }, [step, finished]);

  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap4)}>
      <Subagent.Root status={status} defaultOpen>
        <Subagent.Header
          name="Research agent"
          model="small"
          duration={finished ? 'Ran for 6 seconds' : undefined}
        />
        <Subagent.Content>
          <Subagent.Instructions>{TASK}</Subagent.Instructions>
          {step > 0 && (
            <Subagent.Tools>
              {CALLS.slice(0, step).map((call, index) => (
                <Subagent.Tool
                  key={index}
                  name={call.name}
                  status={index < step - 1 || finished ? 'done' : 'running'}
                >
                  {call.detail}
                </Subagent.Tool>
              ))}
            </Subagent.Tools>
          )}
          {finished && <Subagent.Output output={RESULT} />}
        </Subagent.Content>
      </Subagent.Root>
      <div>
        <Button variant="outline" size="xs" onClick={() => setStep(0)} disabled={!finished}>
          Run again
        </Button>
      </div>
    </div>
  );
}

export function SubagentWithTools() {
  return (
    <div {...stylex.props(frame)}>
      <Subagent.Root status="running" defaultOpen>
        <Subagent.Header name="Code agent" model="large" />
        <Subagent.Content>
          <Subagent.Instructions>Rename the color prop of Badge to tone.</Subagent.Instructions>
          <Subagent.Tools>
            <Subagent.Tool name="grep" status="done">
              12 matches
            </Subagent.Tool>
            <Tool.Root state="output-available" role="listitem">
              <Tool.Header name="edit_file" />
              <Tool.Content>
                <Tool.Input input={{ path: 'src/badge.tsx', find: 'color', replace: 'tone' }} />
                <Tool.Output output="1 file changed" />
              </Tool.Content>
            </Tool.Root>
            <Subagent.Tool name="run_tests" status="running" />
          </Subagent.Tools>
        </Subagent.Content>
      </Subagent.Root>
    </div>
  );
}

export function SubagentError() {
  return (
    <div {...stylex.props(frame)}>
      <Subagent.Root status="error" defaultOpen>
        <Subagent.Header name="Research agent" duration="Stopped after 30 seconds" />
        <Subagent.Content>
          <Subagent.Tools>
            <Subagent.Tool name="web_search" status="error">
              The search service did not answer.
            </Subagent.Tool>
          </Subagent.Tools>
          <Subagent.Output errorText="The agent could not reach the web." />
        </Subagent.Content>
      </Subagent.Root>
    </div>
  );
}
