import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen } from '../test-utils';
import { TestResults, type TestStatus, type TestSummary } from './test-results';
import { formatDuration } from '../_utils/format-duration';
import { styles } from './test-results.styles';

const testSx = stylex.create({ custom: { color: 'red' } });

const SUMMARY: TestSummary = { passed: 5, failed: 1, skipped: 2, total: 8, duration: 1234 };

function Run({ summary = SUMMARY }: { summary?: TestSummary }) {
  return (
    <TestResults.Root summary={summary}>
      <TestResults.Header>
        <TestResults.Summary />
        <TestResults.Duration />
      </TestResults.Header>
      <TestResults.Progress />
      <TestResults.Content>
        <TestResults.Suite name="button.test.tsx" status="passed">
          <TestResults.SuiteName />
          <TestResults.SuiteContent>
            <TestResults.Test name="renders" status="passed" duration={12} />
          </TestResults.SuiteContent>
        </TestResults.Suite>
        <TestResults.Suite name="dialog.test.tsx" status="failed">
          <TestResults.SuiteName />
          <TestResults.SuiteContent>
            <TestResults.Test name="closes on Escape" status="failed" duration={48}>
              <TestResults.Error
                message="expected true to be false"
                stack={'    at dialog.test.tsx:20:5'}
              />
            </TestResults.Test>
          </TestResults.SuiteContent>
        </TestResults.Suite>
      </TestResults.Content>
    </TestResults.Root>
  );
}

describe('formatDuration', () => {
  it.each([
    [0, '0ms'],
    [0.4, '0ms'],
    [12, '12ms'],
    [999.4, '999ms'],
    [1000, '1s'],
    [1234, '1.2s'],
    [1250, '1.3s'],
    [12_345, '12.3s'],
    [59_940, '59.9s'],
    [59_960, '1m'],
    [60_000, '1m'],
    [125_000, '2m 5s'],
    [3_600_000, '60m'],
    [-5, '0ms'],
  ])('formats %d ms as "%s"', (ms, text) => {
    expect(formatDuration(ms)).toBe(text);
  });
});

describe('TestResults summary', () => {
  it('shows each count with a mark', () => {
    render(<Run />);
    for (const text of ['5 passed', '1 failed', '2 skipped']) {
      const count = screen.getByText(text, { exact: false });
      expect(count.querySelector('svg')).not.toBeNull();
      expect(count.querySelector('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('marks each count with the matching status, so the glyph differs', () => {
    render(<Run />);
    expect(screen.getByText('5 passed', { exact: false })).toHaveAttribute('data-status', 'done');
    expect(screen.getByText('1 failed', { exact: false })).toHaveAttribute('data-status', 'error');
    expect(screen.getByText('2 skipped', { exact: false })).toHaveAttribute(
      'data-status',
      'skipped',
    );
  });

  it('hides the skipped count when nothing was skipped', () => {
    render(<Run summary={{ passed: 3, failed: 0 }} />);
    expect(screen.getByText('0 failed', { exact: false })).toBeInTheDocument();
    expect(screen.queryByText(/skipped/)).toBeNull();
  });

  it('translates the words with `labels`', () => {
    render(
      <TestResults.Root summary={SUMMARY}>
        <TestResults.Summary labels={{ passed: 'bestanden' }} />
      </TestResults.Root>,
    );
    expect(screen.getByText('5 bestanden', { exact: false })).toBeInTheDocument();
  });

  it('shows the duration of the run', () => {
    render(<Run />);
    expect(screen.getByText('1.2s')).toBeVisible();
  });

  it('takes a duration in `ms`', () => {
    render(<TestResults.Duration ms={850} />);
    expect(screen.getByText('850ms')).toBeInTheDocument();
  });

  it('renders the summary parts only with a summary', () => {
    const { container } = render(
      <TestResults.Root>
        <TestResults.Summary />
        <TestResults.Duration />
        <TestResults.Progress />
      </TestResults.Root>,
    );
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });
});

describe('TestResults progress', () => {
  it('is a progress bar with a text alternative', () => {
    render(<Run />);
    const bar = screen.getByRole('progressbar', { name: 'Tests' });
    expect(bar).toHaveAttribute('aria-valuenow', '8');
    expect(bar).toHaveAttribute('aria-valuemax', '8');
    expect(bar).toHaveAttribute('aria-valuetext', '5 passed, 1 failed, 2 skipped');
  });

  it('shows the tests that have not run in a run in progress', () => {
    render(<Run summary={{ passed: 3, failed: 1, total: 10 }} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '4');
    expect(bar).toHaveAttribute('aria-valuemax', '10');
    expect(bar).toHaveAttribute('aria-valuetext', '3 passed, 1 failed, 4 of 10 run');
    expect(bar.children).toHaveLength(3);
  });

  it('draws one segment per kind with tests', () => {
    render(<Run summary={{ passed: 4, failed: 0 }} />);
    const bar = screen.getByRole('progressbar');
    expect(bar.children).toHaveLength(1);
    expect(bar.firstElementChild).toHaveClass(atomicClass(styles.passedBar));
  });
});

describe('TestResults suites and tests', () => {
  const cases: [TestStatus, string, string][] = [
    ['passed', 'done', 'Passed'],
    ['failed', 'error', 'Failed'],
    ['skipped', 'skipped', 'Skipped'],
    ['running', 'running', 'Running'],
    ['pending', 'pending', 'Pending'],
  ];

  it.each(cases)('maps a %s suite to the %s Trace status', (status, trace, text) => {
    render(
      <TestResults.Suite name="a.test.ts" status={status}>
        <TestResults.SuiteName />
      </TestResults.Suite>,
    );
    const name = screen.getByRole('button', { name: new RegExp(`^${text},\\s?a\\.test\\.ts$`) });
    expect(name).toHaveAttribute('data-status', trace);
  });

  it.each(cases)('maps a %s test to the %s Trace status', (status, trace, text) => {
    render(
      <TestResults.Content>
        <TestResults.Test name="works" status={status} />
      </TestResults.Content>,
    );
    const item = screen.getByRole('listitem');
    expect(item).toHaveAttribute('data-status', trace);
    expect(item).toHaveTextContent(new RegExp(`^${text},\\s?works$`));
  });

  it('opens a failed suite at the start and keeps a passed suite closed', () => {
    render(<Run />);
    expect(screen.getByRole('button', { name: /button\.test\.tsx/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getByRole('button', { name: /dialog\.test\.tsx/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByText('closes on Escape')).toBeVisible();
  });

  it('keeps a failed suite closed with `defaultOpen={false}`', () => {
    render(
      <TestResults.Suite name="a.test.ts" status="failed" defaultOpen={false}>
        <TestResults.SuiteName />
      </TestResults.Suite>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens a suite with a click and with the keyboard', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <TestResults.Suite name="a.test.ts" status="passed" onOpenChange={onOpenChange}>
        <TestResults.SuiteName />
        <TestResults.SuiteContent>
          <TestResults.Test name="works" status="passed" />
        </TestResults.SuiteContent>
      </TestResults.Suite>,
    );
    const name = screen.getByRole('button');
    await user.click(name);
    expect(name).toHaveAttribute('aria-expanded', 'true');
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    await user.keyboard('{Enter}');
    expect(name).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders no body for children that render nothing', () => {
    render(
      <TestResults.Content>
        <TestResults.Test name="works" status="passed">
          {false}
        </TestResults.Test>
      </TestResults.Content>,
    );
    expect(screen.getByRole('listitem').querySelector(':scope > div')).toBeNull();
  });

  it('shows the duration of a test', () => {
    render(<Run />);
    expect(screen.getByText('48ms')).toBeVisible();
  });

  it('translates the status text of a test and a suite', () => {
    render(
      <TestResults.Suite name="a.test.ts" status="failed">
        <TestResults.SuiteName labels={{ failed: 'Fehlgeschlagen' }} />
        <TestResults.SuiteContent>
          <TestResults.Test name="works" status="skipped" labels={{ skipped: 'Übersprungen' }} />
        </TestResults.SuiteContent>
      </TestResults.Suite>,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName(/^Fehlgeschlagen,\s?a\.test\.ts$/);
    expect(screen.getByText('works').closest('[role="listitem"]')).toHaveTextContent(
      /^Übersprungen,\s?works$/,
    );
  });
});

describe('TestResults error', () => {
  it('shows the message and the stack in a named code region', () => {
    render(<Run />);
    const region = screen.getByRole('region', { name: 'Error' });
    expect(region.textContent).toBe('expected true to be false\n    at dialog.test.tsx:20:5\n');
    expect(screen.getByText('expected true to be false').parentElement).toHaveClass(
      atomicClass(styles.message),
    );
  });

  it('renders nothing without a message or a stack', () => {
    const { container } = render(<TestResults.Error />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('TestResults accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<Run />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations in a run in progress', async () => {
    const { container } = render(
      <TestResults.Root summary={{ passed: 1, failed: 0, total: 4 }}>
        <TestResults.Progress />
        <TestResults.Content>
          <TestResults.Suite name="a.test.ts" status="running" defaultOpen>
            <TestResults.SuiteName />
            <TestResults.SuiteContent>
              <TestResults.Test name="one" status="passed" />
              <TestResults.Test name="two" status="running" />
              <TestResults.Test name="three" status="pending" />
            </TestResults.SuiteContent>
          </TestResults.Suite>
        </TestResults.Content>
      </TestResults.Root>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('TestResults styles', () => {
  it('applies sx to every part', () => {
    render(
      <TestResults.Root summary={SUMMARY} sx={testSx.custom} data-testid="root">
        <TestResults.Header sx={testSx.custom} data-testid="header">
          <TestResults.Summary sx={testSx.custom} data-testid="summary" />
          <TestResults.Duration sx={testSx.custom} data-testid="duration" />
        </TestResults.Header>
        <TestResults.Progress sx={testSx.custom} data-testid="progress" />
        <TestResults.Content sx={testSx.custom} data-testid="content">
          <TestResults.Suite
            name="a.test.ts"
            status="failed"
            sx={testSx.custom}
            data-testid="suite"
          >
            <TestResults.SuiteName sx={testSx.custom} />
            <TestResults.SuiteContent sx={testSx.custom} data-testid="suite-content">
              <TestResults.Test name="x" status="failed" sx={testSx.custom} data-testid="test">
                <TestResults.Error message="no" sx={testSx.custom} data-testid="error" />
              </TestResults.Test>
            </TestResults.SuiteContent>
          </TestResults.Suite>
        </TestResults.Content>
      </TestResults.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of [
      'root',
      'header',
      'summary',
      'duration',
      'progress',
      'content',
      'suite',
      'suite-content',
      'test',
      'error',
    ]) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('button')).toHaveClass(custom);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-header' } as unknown as Record<string, never>;
    render(<TestResults.Header data-testid="header" {...cast} />);
    const header = screen.getByTestId('header');
    expect(header).toHaveClass('my-header');
    expect(header).toHaveClass(atomicClass(styles.header));
  });
});
