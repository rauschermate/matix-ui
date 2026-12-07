import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, waitFor, within } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Trace } from './trace';

const testSx = stylex.create({ custom: { color: 'red' } });

async function rules() {
  return stylexRules(require.resolve('./trace.styles.ts'));
}

function Steps() {
  return (
    <Trace.Root aria-label="Agent steps">
      <Trace.Line status="done">
        <Trace.Icon />
        <Trace.Title>Searched the web</Trace.Title>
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
  );
}

function Summary(props: { defaultOpen?: boolean; keepMounted?: boolean }) {
  return (
    <Trace.Root>
      <Trace.Collapsible defaultOpen={props.defaultOpen}>
        <Trace.Trigger status="done">
          <Trace.Icon />
          <Trace.Title>Researched in 2 steps</Trace.Title>
        </Trace.Trigger>
        <Trace.Content keepMounted={props.keepMounted}>
          <Trace.Line status="done">
            <Trace.Icon />
            <Trace.Title>Searched the web</Trace.Title>
          </Trace.Line>
          <Trace.Line status="done">
            <Trace.Icon />
            <Trace.Title>Read 4 sources</Trace.Title>
          </Trace.Line>
        </Trace.Content>
      </Trace.Collapsible>
    </Trace.Root>
  );
}

describe('Trace', () => {
  it('reads as a list with one item per line', () => {
    render(<Steps />);
    const list = screen.getByRole('list', { name: 'Agent steps' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
  });

  it('announces the status of each line before its title', () => {
    render(<Steps />);
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent(/^Done,\s?Searched the web$/);
    expect(items[1]).toHaveTextContent(/^Running,\s?Reading 4 sources$/);
    expect(items[2]).toHaveTextContent(/^Pending,\s?Write the answer$/);
  });

  it('marks the row with the status', () => {
    render(<Steps />);
    expect(screen.getAllByRole('listitem').map((item) => item.dataset.status)).toEqual([
      'done',
      'running',
      'pending',
    ]);
  });

  it('announces no status for a neutral line', () => {
    render(
      <Trace.Root>
        <Trace.Line>
          <Trace.Title>Started</Trace.Title>
        </Trace.Line>
      </Trace.Root>,
    );
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent(/^Started$/);
    expect(item).not.toHaveAttribute('data-status');
  });

  it('announces a skipped step and shows its own glyph', async () => {
    const trace = await rules();
    render(
      <Trace.Root>
        <Trace.Line status="skipped">
          <Trace.Icon />
          <Trace.Title>Delete the old build</Trace.Title>
        </Trace.Line>
      </Trace.Root>,
    );
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent(/^Skipped,\s?Delete the old build$/);
    expect(item).toHaveAttribute('data-status', 'skipped');
    const glyphs = [...item.querySelectorAll('path')].map((path) => rulesFor(path, trace));
    expect(glyphs.filter((css) => css.includes('[data-status="skipped"]'))).toHaveLength(1);
  });

  it('replaces the status text with `labels`', () => {
    render(
      <Trace.Root>
        <Trace.Line status="error" labels={{ error: 'Fehler' }}>
          <Trace.Title>Suche</Trace.Title>
        </Trace.Line>
      </Trace.Root>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent(/^Fehler,\s?Suche$/);
  });

  it('hides the icon from assistive technology', () => {
    render(<Steps />);
    const icons = document.querySelectorAll('[aria-hidden="true"]');
    expect(icons).toHaveLength(3);
  });

  it('renders a custom icon in place of the default glyphs', () => {
    render(
      <Trace.Root>
        <Trace.Line status="done">
          <Trace.Icon>
            <svg data-testid="custom" />
          </Trace.Icon>
          <Trace.Title>Ran a tool</Trace.Title>
        </Trace.Line>
      </Trace.Root>,
    );
    const custom = screen.getByTestId('custom');
    expect(custom.parentElement?.querySelectorAll('path')).toHaveLength(0);
  });

  it('shows a description under the title', () => {
    render(
      <Trace.Root>
        <Trace.Line status="error">
          <Trace.Icon />
          <Trace.Title>Fetch failed</Trace.Title>
          <Trace.Description>The server returned 503.</Trace.Description>
        </Trace.Line>
      </Trace.Root>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent(
      /^Error,\s?Fetch failedThe server returned 503\.$/,
    );
  });

  it('puts custom content under the text with Trace.Body', async () => {
    const trace = await rules();
    render(
      <Trace.Root>
        <Trace.Line status="done">
          <Trace.Icon />
          <Trace.Title>Searched the web</Trace.Title>
          <Trace.Body data-testid="body">
            <a href="https://example.com">example.com</a>
          </Trace.Body>
        </Trace.Line>
      </Trace.Root>,
    );
    const body = screen.getByTestId('body');
    expect(body.tagName).toBe('DIV');
    expect(screen.getByRole('listitem')).toContainElement(body);
    expect(within(body).getByRole('link', { name: 'example.com' })).toBeInTheDocument();
    expect(rulesFor(body, trace)).toContain('grid-column:2 / -1');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Steps />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations when a collapsible line is open', async () => {
    const { container } = render(<Summary defaultOpen />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('applies sx to every part', () => {
    const { container } = render(
      <Trace.Root sx={testSx.custom} data-testid="root">
        <Trace.Line sx={testSx.custom} data-testid="line">
          <Trace.Icon sx={testSx.custom} data-testid="icon" />
          <Trace.Title sx={testSx.custom}>Title</Trace.Title>
          <Trace.Description sx={testSx.custom}>Description</Trace.Description>
          <Trace.Body sx={testSx.custom}>Extra</Trace.Body>
        </Trace.Line>
        <Trace.Collapsible sx={testSx.custom} data-testid="collapsible" defaultOpen>
          <Trace.Trigger sx={testSx.custom}>Trigger</Trace.Trigger>
          <Trace.Content sx={testSx.custom} data-testid="content">
            Body
          </Trace.Content>
        </Trace.Collapsible>
      </Trace.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'line', 'icon', 'collapsible', 'content']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByText('Title')).toHaveClass(custom);
    expect(screen.getByText('Description')).toHaveClass(custom);
    expect(screen.getByText('Extra')).toHaveClass(custom);
    expect(screen.getByRole('button', { name: 'Trigger' })).toHaveClass(custom);
    expect(container.querySelectorAll(`.${custom}`)).toHaveLength(9);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-line' } as unknown as Record<string, never>;
    render(
      <Trace.Root>
        <Trace.Line {...cast}>
          <Trace.Title>Title</Trace.Title>
        </Trace.Line>
      </Trace.Root>,
    );
    const line = screen.getByRole('listitem');
    expect(line).toHaveClass('my-line');
    expect(line.className).toContain('trace__styles.row');
  });
});

describe('Trace collapsible', () => {
  it('renders the trigger as a full line in a button', () => {
    render(<Summary />);
    const trigger = screen.getByRole('button', { name: /^Done,\s?Researched in 2 steps$/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('data-status', 'done');
  });

  it('opens and closes on click', async () => {
    const user = userEvent.setup();
    render(<Summary />);
    const trigger = screen.getByRole('button');
    expect(screen.queryByText('Searched the web')).toBeNull();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(screen.getByText('Searched the web')).toBeVisible());
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens with Enter and Space', async () => {
    const user = userEvent.setup();
    render(<Summary />);
    await user.tab();
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('nests the steps in a list inside the item', () => {
    render(<Summary defaultOpen />);
    const [outer, inner] = screen.getAllByRole('list');
    expect(within(outer).getAllByRole('listitem')).toHaveLength(3);
    expect(within(inner).getAllByRole('listitem')).toHaveLength(2);
  });

  it('supports controlled `open` with `onOpenChange`', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Trace.Root>
        <Trace.Collapsible open={false} onOpenChange={onOpenChange}>
          <Trace.Trigger>
            <Trace.Title>Thought for 4s</Trace.Title>
          </Trace.Trigger>
          <Trace.Content>Details</Trace.Content>
        </Trace.Collapsible>
      </Trace.Root>,
    );
    await user.click(screen.getByRole('button'));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('marks the list of an open panel live after the first paint', async () => {
    render(<Summary defaultOpen />);
    const list = within(screen.getAllByRole('listitem')[0]).getByRole('list');
    expect(list).not.toHaveAttribute('data-live');
    await waitFor(() => expect(list).toHaveAttribute('data-live', ''));
  });

  it('keeps closed content in the DOM with `keepMounted`', () => {
    render(<Summary keepMounted />);
    expect(screen.getByText('Searched the web')).not.toBeVisible();
  });

  it('nests to any depth', async () => {
    const user = userEvent.setup();
    render(
      <Trace.Root>
        <Trace.Collapsible>
          <Trace.Trigger status="running">
            <Trace.Title>Level 1</Trace.Title>
          </Trace.Trigger>
          <Trace.Content>
            <Trace.Collapsible>
              <Trace.Trigger status="done">
                <Trace.Title>Level 2</Trace.Title>
              </Trace.Trigger>
              <Trace.Content>
                <Trace.Line status="done">
                  <Trace.Title>Level 3</Trace.Title>
                </Trace.Line>
              </Trace.Content>
            </Trace.Collapsible>
          </Trace.Content>
        </Trace.Collapsible>
      </Trace.Root>,
    );
    await user.click(screen.getByRole('button', { name: /^Running,\s?Level 1$/ }));
    await user.click(screen.getByRole('button', { name: /^Done,\s?Level 2$/ }));
    await waitFor(() => expect(screen.getByText('Level 3')).toBeVisible());
    expect(screen.getAllByRole('list')).toHaveLength(3);
  });

  it('replaces the chevron with `icons.indicator`', () => {
    render(
      <Trace.Root>
        <Trace.Collapsible>
          <Trace.Trigger icons={{ indicator: <svg data-testid="indicator" /> }}>
            <Trace.Title>Toggle</Trace.Title>
          </Trace.Trigger>
        </Trace.Collapsible>
      </Trace.Root>,
    );
    expect(screen.getByTestId('indicator').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Trace status styles', () => {
  it('turns the chevron when the panel opens', async () => {
    const trace = await rules();
    render(<Summary />);
    const chevron = screen.getByRole('button').lastElementChild!;
    expect(rulesFor(chevron, trace)).toMatch(
      /\[data-panel-open\][^{]*\{transform:rotate\(180deg\)/,
    );
  });

  it('colors an error line with the danger token', async () => {
    const trace = await rules();
    render(
      <Trace.Root>
        <Trace.Line status="error">
          <Trace.Title>Failed</Trace.Title>
        </Trace.Line>
      </Trace.Root>,
    );
    expect(rulesFor(screen.getByText('Failed'), trace)).toMatch(
      /\[data-status="error"\][^{]*\{color:var\(/,
    );
  });

  it('shimmers the title only on a running row', async () => {
    const shimmer = await stylexRules(require.resolve('../shimmer/shimmer.styles.ts'));
    render(
      <Trace.Root>
        <Trace.Line status="running">
          <Trace.Title>Searching</Trace.Title>
        </Trace.Line>
      </Trace.Root>,
    );
    const css = rulesFor(screen.getByText('Searching'), shimmer);
    expect(css).toMatch(/\[data-status="running"\][^{]*\{animation-name:/);
    expect(css).not.toMatch(/^\.[a-z0-9]+\{animation-name:/m);
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*running[^}]*\{animation-name:none/);
  });

  it('lets a line enter only in a live list, and only fades it under reduced motion', async () => {
    const trace = await rules();
    render(<Summary defaultOpen />);
    const css = rulesFor(screen.getAllByRole('listitem')[1], trace);
    expect(css).toMatch(
      /@starting-style\{[^{]*\{opacity:calc\(1 - var\(--mtx-trace-enter,0\)\)\}\}/,
    );
    expect(css).toMatch(
      /@starting-style\{[^{]*\{transform:translateY\(calc\(var\(--mtx-trace-enter/,
    );
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*transition-property:opacity\}/);
    const list = within(screen.getAllByRole('listitem')[0]).getByRole('list');
    expect(rulesFor(list, trace)).toMatch(/\[data-live\][^{]*\{--mtx-trace-enter:1\}/);
  });

  it('cross-fades the glyphs and stops the fade under reduced motion', async () => {
    const trace = await rules();
    render(<Steps />);
    const path = document.querySelector('path')!;
    const css = rulesFor(path, trace);
    expect(css).toContain('transition-property:opacity');
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*transition-duration:0s/);
  });
});
