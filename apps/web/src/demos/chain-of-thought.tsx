'use client';

import { useEffect, useState } from 'react';
import { FileText, Globe, PenLine } from 'lucide-react';
import {
  ChainOfThought,
  type ChainOfThoughtStepStatus,
} from '@matixui/components/chain-of-thought';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;

const RESULTS = [
  'https://oceanservice.noaa.gov/facts/gulfstream.html',
  'https://en.wikipedia.org/wiki/Gulf_Stream',
  'https://www.rapid.ac.uk/',
  'https://www.ipcc.ch/report/ar6/wg1/',
];

const STEPS = [
  { active: 'Searching the web', complete: 'Searched the web', description: 'Found 4 results' },
  { active: 'Reading 4 sources', complete: 'Read 4 sources' },
  {
    active: 'Comparing the measurements',
    complete: 'Compared the measurements',
    description: 'Direct records since 2004 and older proxy records',
  },
  { active: 'Writing the answer', complete: 'Wrote the answer' },
];

function statusOf(index: number, step: number): ChainOfThoughtStepStatus {
  if (index < step) return 'complete';
  return index === step ? 'active' : 'pending';
}

export function ChainOfThoughtDefault() {
  const [step, setStep] = useState(0);
  const done = step >= STEPS.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setStep((s) => s + 1), 2000);
    return () => clearTimeout(timer);
  }, [step, done]);

  return (
    <div {...stylex.props(frame, layout.flex, layout.col, layout.gap4)}>
      <ChainOfThought.Root defaultOpen>
        <ChainOfThought.Header status={done ? 'complete' : 'active'}>
          {done ? `Researched in ${STEPS.length} steps` : 'Researching the Gulf Stream'}
        </ChainOfThought.Header>
        <ChainOfThought.Content>
          {STEPS.map((item, index) => {
            const status = statusOf(index, step);
            return (
              <ChainOfThought.Step
                key={item.complete}
                status={status}
                label={status === 'complete' ? item.complete : item.active}
                description={status === 'pending' ? undefined : item.description}
              >
                {index === 0 && status !== 'pending' ? (
                  <ChainOfThought.SearchResults>
                    {RESULTS.map((href) => (
                      <ChainOfThought.SearchResult key={href} href={href} />
                    ))}
                  </ChainOfThought.SearchResults>
                ) : null}
              </ChainOfThought.Step>
            );
          })}
        </ChainOfThought.Content>
      </ChainOfThought.Root>
      <div>
        <Button variant="outline" size="xs" onClick={() => setStep(0)} disabled={!done}>
          Run again
        </Button>
      </div>
    </div>
  );
}

export function ChainOfThoughtSummary() {
  return (
    <div {...stylex.props(frame)}>
      <ChainOfThought.Root>
        <ChainOfThought.Header status="complete">Researched in 3 steps</ChainOfThought.Header>
        <ChainOfThought.Content>
          <ChainOfThought.Step status="complete" label="Searched the web" />
          <ChainOfThought.Step status="complete" label="Read 4 sources" />
          <ChainOfThought.Step status="complete" label="Wrote the answer" />
        </ChainOfThought.Content>
      </ChainOfThought.Root>
    </div>
  );
}

export function ChainOfThoughtCustomIcon() {
  return (
    <div {...stylex.props(frame)}>
      <ChainOfThought.Root defaultOpen>
        <ChainOfThought.Header>Chain of thought</ChainOfThought.Header>
        <ChainOfThought.Content>
          <ChainOfThought.Step
            status="complete"
            icon={<Globe size="1em" />}
            label="Searched for “Gulf Stream speed”"
          >
            <ChainOfThought.SearchResults>
              <ChainOfThought.SearchResult href="https://oceanservice.noaa.gov/facts/gulfstream.html" />
              <ChainOfThought.SearchResult href="https://www.rapid.ac.uk/">
                RAPID array
              </ChainOfThought.SearchResult>
              <ChainOfThought.SearchResult>Saved notes</ChainOfThought.SearchResult>
            </ChainOfThought.SearchResults>
          </ChainOfThought.Step>
          <ChainOfThought.Step
            status="active"
            icon={<FileText size="1em" />}
            label="Reading the RAPID report"
            description="Page 4 of 12"
          />
          <ChainOfThought.Step
            status="pending"
            icon={<PenLine size="1em" />}
            label="Write the answer"
          />
        </ChainOfThought.Content>
      </ChainOfThought.Root>
    </div>
  );
}
