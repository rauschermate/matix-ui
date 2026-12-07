'use client';

import type { ReactNode } from 'react';
import { TestResults, type TestStatus } from '@matixui/components/test-results';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

const frame = [layout.wFull, layout.maxW500] as const;

interface Suite {
  name: string;
  status: TestStatus;
  tests: { name: string; status: TestStatus; duration?: number }[];
}

function Suites({ suites, children }: { suites: Suite[]; children?: ReactNode }) {
  return (
    <TestResults.Content>
      {suites.map((suite) => (
        <TestResults.Suite key={suite.name} name={suite.name} status={suite.status}>
          <TestResults.SuiteName />
          <TestResults.SuiteContent>
            {suite.tests.map((test) => (
              <TestResults.Test key={test.name} {...test}>
                {test.status === 'failed' && children}
              </TestResults.Test>
            ))}
          </TestResults.SuiteContent>
        </TestResults.Suite>
      ))}
    </TestResults.Content>
  );
}

const PASSING: Suite[] = [
  {
    name: 'src/button.test.tsx',
    status: 'passed',
    tests: [
      { name: 'renders its label', status: 'passed', duration: 4 },
      { name: 'calls onClick', status: 'passed', duration: 1 },
      { name: 'is disabled while loading', status: 'passed', duration: 1 },
    ],
  },
  {
    name: 'src/dialog.test.tsx',
    status: 'passed',
    tests: [
      { name: 'opens from the trigger', status: 'passed', duration: 12 },
      { name: 'closes on Escape', status: 'passed', duration: 7 },
      { name: 'traps focus', status: 'skipped' },
    ],
  },
];

export function TestResultsDefault() {
  return (
    <div {...stylex.props(frame)}>
      <TestResults.Root summary={{ passed: 5, failed: 0, skipped: 1, total: 6, duration: 182 }}>
        <TestResults.Header>
          <TestResults.Summary />
          <TestResults.Duration />
        </TestResults.Header>
        <TestResults.Progress />
        <Suites suites={PASSING} />
      </TestResults.Root>
    </div>
  );
}

const FAILING: Suite[] = [
  PASSING[0],
  {
    name: 'src/date-picker.test.tsx',
    status: 'failed',
    tests: [
      { name: 'opens the calendar', status: 'passed', duration: 31 },
      { name: 'selects a date with the keyboard', status: 'failed', duration: 48 },
      { name: 'keeps the month in view', status: 'passed', duration: 22 },
    ],
  },
];

const MESSAGE = `AssertionError: expected '2026-12-07' to be '2026-12-08'
- Expected: "2026-12-08"
+ Received: "2026-12-07"`;

const STACK = `    at src/date-picker.test.tsx:88:31
    at processTicksAndRejections (node:internal/process/task_queues:95:5)`;

export function TestResultsFailing() {
  return (
    <div {...stylex.props(frame)}>
      <TestResults.Root summary={{ passed: 5, failed: 1, total: 6, duration: 1240 }}>
        <TestResults.Header>
          <TestResults.Summary />
          <TestResults.Duration />
        </TestResults.Header>
        <TestResults.Progress />
        <Suites suites={FAILING}>
          <TestResults.Error message={MESSAGE} stack={STACK} />
        </Suites>
      </TestResults.Root>
    </div>
  );
}

const RUNNING: Suite[] = [
  PASSING[0],
  {
    name: 'src/table.test.tsx',
    status: 'running',
    tests: [
      { name: 'sorts by a column', status: 'passed', duration: 18 },
      { name: 'selects a row', status: 'running' },
      { name: 'pages through rows', status: 'pending' },
    ],
  },
  { name: 'src/tabs.test.tsx', status: 'pending', tests: [] },
];

export function TestResultsRunning() {
  return (
    <div {...stylex.props(frame)}>
      <TestResults.Root summary={{ passed: 4, failed: 0, total: 11 }}>
        <TestResults.Header>
          <TestResults.Summary />
        </TestResults.Header>
        <TestResults.Progress />
        <Suites suites={RUNNING} />
      </TestResults.Root>
    </div>
  );
}
