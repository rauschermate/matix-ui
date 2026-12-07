'use client';

import { useEffect, useState } from 'react';
import { FileText, Globe } from 'lucide-react';
import { Trace, type TraceStatus } from '@matixui/components/trace';
import { Button } from '@matixui/components/button';
import { Badge } from '@matixui/components/badge';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW400] as const;

export function TraceDefault() {
  return (
    <div {...stylex.props(frame)}>
      <Trace.Root>
        <Trace.Line status="running">
          <Trace.Icon />
          <Trace.Title>Searching the web</Trace.Title>
        </Trace.Line>
      </Trace.Root>
    </div>
  );
}

export function TraceSteps() {
  return (
    <div {...stylex.props(frame)}>
      <Trace.Root>
        <Trace.Line status="done">
          <Trace.Icon />
          <Trace.Title>Searched the web</Trace.Title>
          <Trace.Description>Found 12 results</Trace.Description>
        </Trace.Line>
        <Trace.Line status="running">
          <Trace.Icon />
          <Trace.Title>Reading 4 sources</Trace.Title>
        </Trace.Line>
        <Trace.Line status="pending">
          <Trace.Icon />
          <Trace.Title>Write the answer</Trace.Title>
        </Trace.Line>
      </Trace.Root>
    </div>
  );
}

export function TraceSummary() {
  return (
    <div {...stylex.props(frame)}>
      <Trace.Root>
        <Trace.Collapsible>
          <Trace.Trigger status="done">
            <Trace.Icon />
            <Trace.Title>Researched in 3 steps</Trace.Title>
          </Trace.Trigger>
          <Trace.Content>
            <Trace.Line status="done">
              <Trace.Icon />
              <Trace.Title>Searched the web</Trace.Title>
              <Trace.Description>Found 12 results</Trace.Description>
            </Trace.Line>
            <Trace.Line status="done">
              <Trace.Icon />
              <Trace.Title>Read 4 sources</Trace.Title>
            </Trace.Line>
            <Trace.Line status="done">
              <Trace.Icon />
              <Trace.Title>Wrote the answer</Trace.Title>
            </Trace.Line>
          </Trace.Content>
        </Trace.Collapsible>
      </Trace.Root>
    </div>
  );
}

export function TraceError() {
  return (
    <div {...stylex.props(frame)}>
      <Trace.Root>
        <Trace.Line status="done">
          <Trace.Icon />
          <Trace.Title>Searched the web</Trace.Title>
        </Trace.Line>
        <Trace.Line status="error">
          <Trace.Icon />
          <Trace.Title>Could not open example.com</Trace.Title>
          <Trace.Description>The server did not answer within 30 seconds.</Trace.Description>
        </Trace.Line>
      </Trace.Root>
    </div>
  );
}

export function TraceNested() {
  return (
    <div {...stylex.props(frame)}>
      <Trace.Root>
        <Trace.Collapsible defaultOpen>
          <Trace.Trigger status="running">
            <Trace.Icon />
            <Trace.Title>Planning the trip</Trace.Title>
          </Trace.Trigger>
          <Trace.Content>
            <Trace.Collapsible defaultOpen>
              <Trace.Trigger status="done">
                <Trace.Icon />
                <Trace.Title>Compared 3 flights</Trace.Title>
              </Trace.Trigger>
              <Trace.Content>
                <Trace.Line status="done">
                  <Trace.Icon />
                  <Trace.Title>Checked the prices</Trace.Title>
                </Trace.Line>
                <Trace.Line status="done">
                  <Trace.Icon />
                  <Trace.Title>Checked the baggage rules</Trace.Title>
                </Trace.Line>
              </Trace.Content>
            </Trace.Collapsible>
            <Trace.Line status="running">
              <Trace.Icon />
              <Trace.Title>Finding a hotel</Trace.Title>
            </Trace.Line>
            <Trace.Line status="pending">
              <Trace.Icon />
              <Trace.Title>Build the plan</Trace.Title>
            </Trace.Line>
          </Trace.Content>
        </Trace.Collapsible>
      </Trace.Root>
    </div>
  );
}

const STEPS = ['Search the web', 'Read 4 sources', 'Write the answer'];

function statusOf(index: number, step: number): TraceStatus {
  if (index < step) return 'done';
  return index === step ? 'running' : 'pending';
}

export function TraceLive() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= STEPS.length) return;
    const timer = setTimeout(() => setStep((s) => s + 1), 1600);
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap4)}>
      <Trace.Root>
        {STEPS.map((title, index) => (
          <Trace.Line key={title} status={statusOf(index, step)}>
            <Trace.Icon />
            <Trace.Title>{title}</Trace.Title>
          </Trace.Line>
        ))}
      </Trace.Root>
      <div>
        <Button
          variant="outline"
          size="xs"
          onClick={() => setStep(0)}
          disabled={step < STEPS.length}
        >
          Run again
        </Button>
      </div>
    </div>
  );
}

export function TraceCustomIcon() {
  return (
    <div {...stylex.props(frame)}>
      <Trace.Root>
        <Trace.Line status="done">
          <Trace.Icon>
            <Globe size="1em" />
          </Trace.Icon>
          <Trace.Title>Searched the web</Trace.Title>
        </Trace.Line>
        <Trace.Line status="running">
          <Trace.Icon>
            <FileText size="1em" />
          </Trace.Icon>
          <Trace.Title>Reading the report</Trace.Title>
        </Trace.Line>
      </Trace.Root>
    </div>
  );
}

export function TraceBody() {
  return (
    <div {...stylex.props(frame)}>
      <Trace.Root>
        <Trace.Line status="done">
          <Trace.Icon />
          <Trace.Title>Searched the web</Trace.Title>
          <Trace.Description>Found 3 results</Trace.Description>
          <Trace.Body>
            <Badge variant="outline" size="sm">
              noaa.gov
            </Badge>{' '}
            <Badge variant="outline" size="sm">
              wikipedia.org
            </Badge>{' '}
            <Badge variant="outline" size="sm">
              rapid.ac.uk
            </Badge>
          </Trace.Body>
        </Trace.Line>
        <Trace.Line status="running">
          <Trace.Icon />
          <Trace.Title>Reading 3 sources</Trace.Title>
        </Trace.Line>
      </Trace.Root>
    </div>
  );
}
