import { describe, expect, it } from 'vitest';
import { render, screen } from './test-utils';
import { Accordion } from './accordion';
import { AlertBanner } from './alert-banner';
import { Calendar } from './calendar';
import { Checkbox } from './checkbox';
import { Confirmation } from './confirmation';
import { NumberField } from './number-field';
import { Message } from './message';
import { Pagination } from './pagination';
import { Plan } from './plan';
import { Queue } from './queue';
import { PromptInput } from './prompt-input';
import { Select } from './select';
import { Subagent } from './subagent';
import { Tool } from './tool';
import { Trace } from './trace';
import { Terminal } from './terminal';
import { StackTrace } from './stack-trace';
import { TestResults } from './test-results';

const mark = (name: string) => <svg data-testid={name} />;

describe('icons prop', () => {
  it('replaces the Checkbox check', () => {
    render(<Checkbox label="Terms" defaultChecked icons={{ checked: mark('checked') }} />);
    expect(screen.getByTestId('checked')).toBeInTheDocument();
  });

  it('replaces only the AlertBanner icon of the given variant', () => {
    const icons = { warning: mark('warning') };
    const { container, rerender } = render(<AlertBanner variant="warning" icons={icons} />);
    expect(screen.getByTestId('warning')).toBeInTheDocument();
    rerender(<AlertBanner variant="info" icons={icons} />);
    expect(screen.queryByTestId('warning')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('keeps the Accordion indicator wrapper, which holds the open rotation', () => {
    render(
      <Accordion.Root>
        <Accordion.Item value="a">
          <Accordion.Header>
            <Accordion.Trigger icons={{ indicator: mark('indicator') }}>Section</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel>Content</Accordion.Panel>
        </Accordion.Item>
      </Accordion.Root>,
    );
    expect(screen.getByTestId('indicator').parentElement).toHaveAttribute('data-accordion-icon');
  });

  it('replaces the Pagination step icons', () => {
    render(
      <Pagination>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous href="#" icons={{ previous: mark('previous') }} />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next href="#" icons={{ next: mark('next') }} />
          </Pagination.Item>
        </Pagination.List>
      </Pagination>,
    );
    expect(screen.getByTestId('previous')).toBeInTheDocument();
    expect(screen.getByTestId('next')).toBeInTheDocument();
  });

  it('replaces the Select trigger icon', () => {
    render(
      <Select
        aria-label="Fruit"
        options={[{ value: 'a', label: 'Apple' }]}
        icons={{ trigger: mark('trigger') }}
      />,
    );
    expect(screen.getByTestId('trigger')).toBeInTheDocument();
  });

  it('replaces the NumberField step icons', () => {
    render(
      <NumberField
        aria-label="Amount"
        icons={{ decrement: mark('decrement'), increment: mark('increment') }}
      />,
    );
    expect(screen.getByTestId('decrement')).toBeInTheDocument();
    expect(screen.getByTestId('increment')).toBeInTheDocument();
  });

  it('replaces the Calendar month icons', () => {
    render(<Calendar icons={{ previous: mark('previous'), next: mark('next') }} />);
    expect(screen.getByTestId('previous')).toBeInTheDocument();
    expect(screen.getByTestId('next')).toBeInTheDocument();
  });

  it('replaces the Trace trigger chevron and keeps its turning wrapper', () => {
    render(
      <Trace.Root>
        <Trace.Collapsible>
          <Trace.Trigger icons={{ indicator: mark('indicator') }}>
            <Trace.Title>Steps</Trace.Title>
          </Trace.Trigger>
        </Trace.Collapsible>
      </Trace.Root>,
    );
    const wrapper = screen.getByTestId('indicator').parentElement!;
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper.className).toContain('trace__styles.chevron');
  });

  it('replaces the Message copy icons', () => {
    render(<Message.CopyAction value="x" icons={{ copy: mark('copy'), copied: mark('copied') }} />);
    expect(screen.getByTestId('copy')).toBeInTheDocument();
    expect(screen.getByTestId('copied')).toBeInTheDocument();
  });

  it('replaces the PromptInput submit icons and keeps each status wrapper', () => {
    render(
      <PromptInput.Root>
        <PromptInput.Submit
          icons={{ send: mark('send'), loading: mark('loading'), stop: mark('stop') }}
        />
      </PromptInput.Root>,
    );
    for (const name of ['send', 'loading', 'stop']) {
      expect(screen.getByTestId(name).parentElement!.className).toContain(
        `prompt-input__styles.${name}`,
      );
    }
  });

  it('replaces the Tool header icon and keeps its status wrapper', () => {
    render(
      <Tool.Root state="output-available">
        <Tool.Trigger name="get_weather" icon={mark('tool')} />
      </Tool.Root>,
    );
    const wrapper = screen.getByTestId('tool').closest<HTMLElement>('[aria-hidden]')!;
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper.className).toContain('trace__styles.icon');
  });

  it('replaces the Subagent header icon and keeps its status wrapper', () => {
    render(
      <Subagent.Root status="running">
        <Subagent.Trigger name="researcher" icon={mark('subagent')} />
      </Subagent.Root>,
    );
    const wrapper = screen.getByTestId('subagent').closest<HTMLElement>('[aria-hidden]')!;
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper.className).toContain('trace__styles.icon');
  });

  it('replaces the chevrons of Plan and Queue and keeps their turning wrappers', () => {
    render(
      <>
        <Plan.Root>
          <Plan.Header>
            <Plan.Trigger icon={mark('plan')} />
          </Plan.Header>
        </Plan.Root>
        <Queue.Section>
          <Queue.SectionTrigger icon={mark('queue')}>To do</Queue.SectionTrigger>
        </Queue.Section>
      </>,
    );
    for (const name of ['plan', 'queue']) {
      const wrapper = screen.getByTestId(name).closest<HTMLElement>('[aria-hidden]')!;
      expect(wrapper).toHaveAttribute('aria-hidden', 'true');
      expect(wrapper.className).toContain('trace__styles.chevron');
    }
  });

  it('replaces the Terminal, StackTrace, and TestResults icons and keeps the status wrapper', () => {
    render(
      <>
        <Terminal.Root exitCode={1}>
          <Terminal.Trigger icon={mark('terminal')}>
            <Terminal.Title>ls</Terminal.Title>
          </Terminal.Trigger>
        </Terminal.Root>
        <StackTrace.Root trace="Error: x">
          <StackTrace.Trigger icon={mark('stack-trace')} />
        </StackTrace.Root>
        <TestResults.Suite name="a.test.ts" status="passed">
          <TestResults.SuiteName icon={mark('suite')} />
        </TestResults.Suite>
        <TestResults.Test name="works" status="passed" icon={mark('test')} />
      </>,
    );
    for (const name of ['terminal', 'stack-trace', 'suite', 'test']) {
      const wrapper = screen.getByTestId(name).closest<HTMLElement>('[aria-hidden]')!;
      expect(wrapper).toHaveAttribute('aria-hidden', 'true');
      expect(wrapper.className).toContain('trace__styles.icon');
    }
  });

  it('replaces the Confirmation result icons', () => {
    render(
      <Confirmation.Root state="approved">
        <Confirmation.Title>Run it?</Confirmation.Title>
        <Confirmation.Accepted icon={mark('accepted')}>Approved</Confirmation.Accepted>
        <Confirmation.Rejected icon={mark('rejected')}>Denied</Confirmation.Rejected>
      </Confirmation.Root>,
    );
    expect(screen.getByTestId('accepted').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('rejected')).toBeInTheDocument();
  });
});
