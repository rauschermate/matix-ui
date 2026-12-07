export const TestResultsDefaultCode = `import { TestResults } from '@matixui/components/test-results';

<TestResults.Root summary={{ passed: 5, failed: 0, skipped: 1, total: 6, duration: 182 }}>
  <TestResults.Header>
    <TestResults.Summary />
    <TestResults.Duration />
  </TestResults.Header>
  <TestResults.Progress />
  <TestResults.Content>
    <TestResults.Suite name="src/button.test.tsx" status="passed">
      <TestResults.SuiteName />
      <TestResults.SuiteContent>
        <TestResults.Test name="renders its label" status="passed" duration={4} />
        <TestResults.Test name="calls onClick" status="passed" duration={1} />
      </TestResults.SuiteContent>
    </TestResults.Suite>
    <TestResults.Suite name="src/dialog.test.tsx" status="passed">…</TestResults.Suite>
  </TestResults.Content>
</TestResults.Root>`;

export const TestResultsFailingCode = `<TestResults.Root summary={{ passed: 5, failed: 1, total: 6, duration: 1240 }}>
  <TestResults.Header>
    <TestResults.Summary />
    <TestResults.Duration />
  </TestResults.Header>
  <TestResults.Progress />
  <TestResults.Content>
    <TestResults.Suite name="src/date-picker.test.tsx" status="failed">
      <TestResults.SuiteName />
      <TestResults.SuiteContent>
        <TestResults.Test name="opens the calendar" status="passed" duration={31} />
        <TestResults.Test name="selects a date with the keyboard" status="failed" duration={48}>
          <TestResults.Error message={error.message} stack={error.stack} />
        </TestResults.Test>
      </TestResults.SuiteContent>
    </TestResults.Suite>
  </TestResults.Content>
</TestResults.Root>`;

export const TestResultsRunningCode = `<TestResults.Root summary={{ passed: 4, failed: 0, total: 11 }}>
  <TestResults.Header>
    <TestResults.Summary />
  </TestResults.Header>
  <TestResults.Progress />
  <TestResults.Content>
    <TestResults.Suite name="src/table.test.tsx" status="running">
      <TestResults.SuiteName />
      <TestResults.SuiteContent>
        <TestResults.Test name="sorts by a column" status="passed" duration={18} />
        <TestResults.Test name="selects a row" status="running" />
        <TestResults.Test name="pages through rows" status="pending" />
      </TestResults.SuiteContent>
    </TestResults.Suite>
  </TestResults.Content>
</TestResults.Root>`;
