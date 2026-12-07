import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TestResults } from './test-results';

const suites = Array.from({ length: 10 }, (_, s) => ({
  name: `suite-${s}.test.ts`,
  failed: s === 3,
  tests: Array.from({ length: 10 }, (_, t) => ({ name: `test ${t}`, failed: s === 3 && t === 4 })),
}));

const summary = { passed: 99, failed: 1, total: 100, duration: 4210 };

describe('TestResults SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render a run of 10 suites and 100 tests to HTML', () => {
        renderToStaticMarkup(
          <TestResults.Root summary={summary}>
            <TestResults.Header>
              <TestResults.Summary />
              <TestResults.Duration />
            </TestResults.Header>
            <TestResults.Progress />
            <TestResults.Content>
              {suites.map((suite) => (
                <TestResults.Suite
                  key={suite.name}
                  name={suite.name}
                  status={suite.failed ? 'failed' : 'passed'}
                  defaultOpen
                >
                  <TestResults.SuiteName />
                  <TestResults.SuiteContent>
                    {suite.tests.map((t) => (
                      <TestResults.Test
                        key={t.name}
                        name={t.name}
                        status={t.failed ? 'failed' : 'passed'}
                        duration={12}
                      >
                        {t.failed && (
                          <TestResults.Error message="expected 1 to be 2" stack="    at a.ts:1:1" />
                        )}
                      </TestResults.Test>
                    ))}
                  </TestResults.SuiteContent>
                </TestResults.Suite>
              ))}
            </TestResults.Content>
          </TestResults.Root>,
        );
      }),
      bench('render a run summary to HTML', () => {
        renderToStaticMarkup(
          <TestResults.Root summary={summary}>
            <TestResults.Header>
              <TestResults.Summary />
              <TestResults.Duration />
            </TestResults.Header>
            <TestResults.Progress />
          </TestResults.Root>,
        );
      }),
    );
  });
});
