import { describe, expect, it } from 'vitest';
import { render, screen } from './test-utils';
import { rulesFor, stylexRules } from './test-stylex';
import { AlertBanner } from './alert-banner';
import { AlertDialog } from './alert-dialog';
import { Card } from './card';
import { Chat } from './chat';
import { Checkbox } from './checkbox';
import { CodeBlock } from './code-block';
import { Confirmation } from './confirmation';
import { Dialog } from './dialog';
import { Drawer } from './drawer';
import { Field } from './field';
import { Input } from './input';
import { Message } from './message';
import { PromptInput } from './prompt-input';
import { RadioGroup } from './radio-group';
import { Switch } from './switch';
import { Tool } from './tool';
import { Trace } from './trace';
import { Reasoning } from './reasoning';
import { ChainOfThought } from './chain-of-thought';
import { InlineCitation } from './inline-citation';
import { Context } from './context';
import { FileTree } from './file-tree';
import { Subagent } from './subagent';
import { Task } from './task';
import { Queue } from './queue';
import { StackTrace } from './stack-trace';

// Breakathlon 30: an unbreakable id, email, or URL overflowed its part, and
// dialog titles ran under the close button.

const WRAP = 'overflow-wrap:anywhere';
const styleFile = (name: string) => require.resolve(`./${name}/${name}.styles.ts`);

describe('long content', () => {
  it('wraps Card title and description', async () => {
    const rules = await stylexRules(styleFile('card'));
    render(
      <Card>
        <Card.Header>
          <Card.Title>Title</Card.Title>
          <Card.Description>Description</Card.Description>
        </Card.Header>
      </Card>,
    );
    expect(rulesFor(screen.getByText('Title'), rules)).toContain(WRAP);
    expect(rulesFor(screen.getByText('Description'), rules)).toContain(WRAP);
  });

  it('wraps AlertBanner text through its content column', async () => {
    const rules = await stylexRules(styleFile('alert-banner'));
    render(<AlertBanner title="Title" description="Description" />);
    const content = rulesFor(screen.getByText('Title').parentElement!, rules);
    expect(content).toContain(WRAP);
    expect(content).toContain('min-width:0');
  });

  it('wraps Trace title and description', async () => {
    const rules = await stylexRules(styleFile('trace'));
    render(
      <Trace.Root>
        <Trace.Line status="error">
          <Trace.Title>Title</Trace.Title>
          <Trace.Description>Description</Trace.Description>
        </Trace.Line>
      </Trace.Root>,
    );
    for (const text of ['Title', 'Description']) {
      const css = rulesFor(screen.getByText(text), rules);
      expect(css).toContain(WRAP);
      expect(css).toContain('min-width:0');
    }
  });

  it('wraps the Chat empty state title and description', async () => {
    const rules = await stylexRules(styleFile('chat'));
    render(<Chat.EmptyState title="Title" description="Description" />);
    for (const text of ['Title', 'Description']) {
      const css = rulesFor(screen.getByText(text), rules);
      expect(css).toContain(WRAP);
      expect(css).toContain('min-width:0');
    }
  });

  it('wraps Message content, so a long URL stays in the bubble', async () => {
    const rules = await stylexRules(styleFile('message'));
    const { container } = render(
      <Message.Root from="user">
        <Message.Content>https://example.com/a/very/long/path</Message.Content>
      </Message.Root>,
    );
    const css = rulesFor(container.querySelector('[data-message-content]')!, rules);
    expect(css).toContain(WRAP);
    expect(css).toContain('min-width:0');
  });

  it('wraps Confirmation text through its root', async () => {
    const rules = await stylexRules(styleFile('confirmation'));
    render(
      <Confirmation.Root state="approval-requested">
        <Confirmation.Title>Title</Confirmation.Title>
      </Confirmation.Root>,
    );
    const root = rulesFor(screen.getByRole('group'), rules);
    expect(root).toContain(WRAP);
    expect(root).toContain('min-width:0');
  });

  it('wraps the Tool error text', async () => {
    const rules = await stylexRules(styleFile('tool'));
    render(
      <Tool.Root state="output-error" defaultOpen>
        <Tool.Content>
          <Tool.Output errorText="Error" />
        </Tool.Content>
      </Tool.Root>,
    );
    expect(rulesFor(screen.getByText('Error', { selector: 'div:not([id])' }), rules)).toContain(
      WRAP,
    );
  });

  it('wraps Reasoning text and truncates a long search result', async () => {
    const reasoning = await stylexRules(styleFile('reasoning'));
    const chain = await stylexRules(styleFile('chain-of-thought'));
    render(
      <>
        <Reasoning.Root defaultOpen>
          <Reasoning.Content>Thinking</Reasoning.Content>
        </Reasoning.Root>
        <ChainOfThought.SearchResult href="https://a.example.com/a/very/long/path">
          Result
        </ChainOfThought.SearchResult>
      </>,
    );
    expect(rulesFor(screen.getByText('Thinking'), reasoning)).toContain(WRAP);
    expect(rulesFor(screen.getByText('Result'), chain)).toContain('text-overflow:ellipsis');
  });

  it('truncates a long FileTree name and wraps Subagent instructions', async () => {
    const tree = await stylexRules(styleFile('file-tree'));
    const subagent = await stylexRules(styleFile('subagent'));
    render(
      <>
        <FileTree.Root aria-label="Files">
          <FileTree.File path="src/name.ts" />
        </FileTree.Root>
        <Subagent.Root status="done" defaultOpen>
          <Subagent.Content>
            <Subagent.Instructions>Task</Subagent.Instructions>
          </Subagent.Content>
        </Subagent.Root>
      </>,
    );
    const name = screen.getByText('name.ts');
    expect(rulesFor(name, tree)).toContain('text-overflow:ellipsis');
    expect(name).toHaveAttribute('title', 'name.ts');
    expect(rulesFor(screen.getByText('Task'), subagent)).toContain(WRAP);
  });

  it('wraps a Task file name and the Queue item text', async () => {
    const task = await stylexRules(styleFile('task'));
    const queue = await stylexRules(styleFile('queue'));
    render(
      <>
        <Task.ItemFile>src/a/very/long/path/to/a/file.ts</Task.ItemFile>
        <ul>
          <Queue.Item>
            <Queue.ItemContent>Todo</Queue.ItemContent>
            <Queue.ItemDescription>Detail</Queue.ItemDescription>
          </Queue.Item>
        </ul>
        <Queue.Section>
          <Queue.SectionTrigger count={1}>Section</Queue.SectionTrigger>
        </Queue.Section>
      </>,
    );
    expect(rulesFor(screen.getByText('src/a/very/long/path/to/a/file.ts'), task)).toContain(WRAP);
    for (const text of ['Todo', 'Detail', 'Section']) {
      expect(rulesFor(screen.getByText(text), queue), text).toContain(WRAP);
    }
  });

  it('wraps the StackTrace error and frames', async () => {
    const rules = await stylexRules(styleFile('stack-trace'));
    render(
      <StackTrace.Root trace={'Error: Message\n    at fn (/a/very/long/path.js:1:1)'} defaultOpen>
        <StackTrace.Trigger />
        <StackTrace.Content />
      </StackTrace.Root>,
    );
    expect(rulesFor(screen.getByText('Message').parentElement!, rules)).toContain(WRAP);
    expect(rulesFor(screen.getByText('fn').closest('li')!, rules)).toContain(WRAP);
  });

  it('wraps Field label, description, and error', async () => {
    const rules = await stylexRules(styleFile('field'));
    render(
      <Field label="Label" description="Description" error="Error">
        <Input />
      </Field>,
    );
    for (const text of ['Label', 'Description']) {
      expect(rulesFor(screen.getByText(text), rules), text).toContain(WRAP);
    }
    expect(rulesFor(screen.getByText('Error').closest('[id]')!, rules)).toContain(WRAP);
  });

  it('wraps CodeBlock lines on request and truncates a long title', async () => {
    const rules = await stylexRules(styleFile('code-block'));
    render(
      <CodeBlock.Root>
        <CodeBlock.Header>
          <CodeBlock.Title>Title</CodeBlock.Title>
        </CodeBlock.Header>
        <CodeBlock.Content wrap>{'x'}</CodeBlock.Content>
      </CodeBlock.Root>,
    );
    const title = rulesFor(screen.getByText('Title'), rules);
    expect(title).toContain('min-width:0');
    expect(title).toContain('text-overflow:ellipsis');
    expect(rulesFor(screen.getByText('x').closest('pre')!, rules)).toContain(WRAP);
    expect(rulesFor(screen.getByText('x'), rules)).toContain('min-width:0');
  });

  it('truncates a long PromptInput attachment name', async () => {
    const rules = await stylexRules(styleFile('prompt-input'));
    render(<PromptInput.Attachment name="Name" />);
    const name = rulesFor(screen.getByText('Name'), rules);
    expect(name).toContain('min-width:0');
    expect(name).toContain('text-overflow:ellipsis');
  });

  it('wraps toggle labels and lets them shrink', async () => {
    const checkboxRules = await stylexRules(styleFile('checkbox'));
    const radioRules = await stylexRules(styleFile('radio-group'));
    const switchRules = await stylexRules(styleFile('switch'));
    render(
      <>
        <Checkbox label="Check" />
        <RadioGroup aria-label="Pick" options={[{ value: 'a', label: 'Radio' }]} />
        <Switch label="Toggle" />
      </>,
    );
    for (const [text, rules, element] of [
      ['Check', checkboxRules, screen.getByText('Check')],
      ['Radio', radioRules, screen.getByText('Radio')],
      ['Toggle', switchRules, screen.getByText('Toggle').parentElement!],
    ] as const) {
      const css = rulesFor(element, rules);
      expect(css, text).toContain(WRAP);
      expect(css, text).toContain('min-width:0');
    }
  });

  it('keeps dialog titles clear of the close button', async () => {
    const cases = [
      ['dialog', Dialog],
      ['alert-dialog', AlertDialog],
      ['drawer', Drawer],
    ] as const;
    for (const [name, Part] of cases) {
      const rules = await stylexRules(styleFile(name));
      const { unmount } = render(
        <Part.Root defaultOpen>
          <Part.Portal>
            <Part.Popup>
              <Part.Title>Title</Part.Title>
              <Part.Description>Description</Part.Description>
            </Part.Popup>
          </Part.Portal>
        </Part.Root>,
      );
      const title = rulesFor(await screen.findByText('Title'), rules);
      expect(title, name).toContain(WRAP);
      expect(title, name).toMatch(/padding-inline-end:/);
      expect(rulesFor(screen.getByText('Description'), rules), name).toContain(WRAP);
      unmount();
    }
  });

  it('wraps InlineCitation source text and quotes', async () => {
    const rules = await stylexRules(styleFile('inline-citation'));
    render(
      <>
        <InlineCitation.Source href="https://example.com/a" title="Title">
          Description
        </InlineCitation.Source>
        <InlineCitation.Quote>Quote</InlineCitation.Quote>
      </>,
    );
    for (const text of ['Title', 'Description', 'Quote']) {
      expect(rulesFor(screen.getByText(text), rules), text).toContain(WRAP);
    }
  });

  it('wraps a Context usage label', async () => {
    const rules = await stylexRules(styleFile('context'));
    render(
      <Context.Root usedTokens={1} maxTokens={10}>
        <Context.Body>
          <Context.Usage label="Label" tokens={1} />
        </Context.Body>
      </Context.Root>,
    );
    const label = rulesFor(screen.getByText('Label'), rules);
    expect(label).toContain(WRAP);
    expect(label).toContain('min-width:0');
  });
});
