import { TestResults } from './test-results';

export { TestResults };
export type {
  TestStatus,
  TestLabels,
  TestSummary,
  TestResultsRootProps,
  TestResultsSummaryProps,
  TestResultsDurationProps,
  TestResultsProgressProps,
  TestResultsSuiteProps,
  TestResultsSuiteNameProps,
  TestResultsTestProps,
  TestResultsErrorProps,
} from './test-results';

// RSC cannot read `TestResults.Root` from a client reference, so each part needs a named export.
// Keep the aliases here: if the shared chunk exports each part, Turbopack bundles Base UI's whole namespace.
export const TestResultsRoot: typeof TestResults.Root = TestResults.Root;
export const TestResultsHeader: typeof TestResults.Header = TestResults.Header;
export const TestResultsSummary: typeof TestResults.Summary = TestResults.Summary;
export const TestResultsDuration: typeof TestResults.Duration = TestResults.Duration;
export const TestResultsProgress: typeof TestResults.Progress = TestResults.Progress;
export const TestResultsContent: typeof TestResults.Content = TestResults.Content;
export const TestResultsSuite: typeof TestResults.Suite = TestResults.Suite;
export const TestResultsSuiteName: typeof TestResults.SuiteName = TestResults.SuiteName;
export const TestResultsSuiteContent: typeof TestResults.SuiteContent = TestResults.SuiteContent;
export const TestResultsTest: typeof TestResults.Test = TestResults.Test;
export const TestResultsError: typeof TestResults.Error = TestResults.Error;
