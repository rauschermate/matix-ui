import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen, within } from '../test-utils';
import { Plan, type PlanRootProps } from './plan';

const testSx = stylex.create({ custom: { color: 'red' } });

function Migration(props: Omit<PlanRootProps, 'children'>) {
  return (
    <Plan.Root completed={2} total={4} {...props}>
      <Plan.Header>
        <Plan.Title>Move the app to the new router</Plan.Title>
        <Plan.Description>Four steps, about ten minutes.</Plan.Description>
        <Plan.Trigger />
      </Plan.Header>
      <Plan.Content>
        <Plan.Step status="done" label="Read the routes" />
        <Plan.Step status="done" label="Move the layouts" description="3 files" />
        <Plan.Step status="running" label="Update the links" />
        <Plan.Step status="pending" label="Run the tests" />
      </Plan.Content>
      <Plan.Footer>
        <Plan.Action variant="outline">Edit plan</Plan.Action>
        <Plan.Action>Start</Plan.Action>
      </Plan.Footer>
    </Plan.Root>
  );
}

describe('Plan', () => {
  it('shows the title as a heading and the description', () => {
    render(<Migration />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Move the app to the new router' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Four steps, about ten minutes.').tagName).toBe('P');
  });

  it('renders the title as another element with `as`', () => {
    render(
      <Plan.Root>
        <Plan.Header>
          <Plan.Title as="h2">Plan</Plan.Title>
        </Plan.Header>
      </Plan.Root>,
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Plan');
  });

  it('lists the steps with the status before each label', () => {
    render(<Migration />);
    const steps = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(steps.map((step) => step.dataset.status)).toEqual([
      'done',
      'done',
      'running',
      'pending',
    ]);
    expect(steps[1]).toHaveTextContent(/^Done,\s?Move the layouts3 files$/);
    expect(steps[2]).toHaveTextContent(/^Running,\s?Update the links$/);
  });

  it('passes the skipped and error statuses to Trace', () => {
    render(
      <Plan.Root>
        <Plan.Content>
          <Plan.Step status="skipped" label="Seed the database" />
          <Plan.Step status="error" label="Deploy" labels={{ error: 'Fehler' }} />
        </Plan.Content>
      </Plan.Root>,
    );
    const [skipped, failed] = screen.getAllByRole('listitem');
    expect(skipped).toHaveAttribute('data-status', 'skipped');
    expect(skipped).toHaveTextContent(/^Skipped,\s?Seed the database$/);
    expect(failed).toHaveTextContent(/^Fehler,\s?Deploy$/);
  });

  it('renders the actions as buttons', async () => {
    const onStart = vi.fn();
    const { user } = render(
      <Plan.Root>
        <Plan.Footer>
          <Plan.Action onClick={onStart}>Start</Plan.Action>
        </Plan.Footer>
      </Plan.Root>,
    );
    await user.click(screen.getByRole('button', { name: 'Start' }));
    expect(onStart).toHaveBeenCalledOnce();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Migration />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Plan progress', () => {
  it('shows the progress in the header as a progress bar', () => {
    render(<Migration />);
    const bar = screen.getByRole('progressbar', { name: '2 of 4 done' });
    expect(bar).toHaveAttribute('aria-valuenow', '2');
    expect(bar).toHaveAttribute('aria-valuemax', '4');
  });

  it('translates the progress text with `labels`', () => {
    render(<Migration labels={{ progress: (done, total) => `${done} von ${total} erledigt` }} />);
    expect(screen.getByRole('progressbar')).toHaveAccessibleName('2 von 4 erledigt');
  });

  it('shows no progress without `total`', () => {
    render(<Migration total={undefined} />);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('shows no progress for a plan with no steps', () => {
    render(<Migration completed={0} total={0} />);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('counts a missing `completed` as zero and caps the bar at the total', () => {
    const { rerender } = render(<Migration completed={undefined} />);
    expect(screen.getByRole('progressbar')).toHaveAccessibleName('0 of 4 done');
    rerender(<Migration completed={6} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '4');
  });
});

describe('Plan open state', () => {
  it('is open by default', () => {
    render(<Migration />);
    expect(screen.getByRole('button', { name: 'Steps' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('starts closed with `defaultOpen={false}`', () => {
    render(<Migration defaultOpen={false} />);
    expect(screen.getByRole('button', { name: 'Steps' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('closes and opens with the trigger and the keyboard', async () => {
    const { user } = render(<Migration />);
    const trigger = screen.getByRole('button', { name: 'Steps' });
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    trigger.focus();
    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports controlled `open` with `onOpenChange`', async () => {
    const onOpenChange = vi.fn();
    const { user } = render(<Migration open onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('button', { name: 'Steps' }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    expect(screen.getByRole('button', { name: 'Steps' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('takes a name and an icon for the trigger', () => {
    render(
      <Plan.Root>
        <Plan.Header>
          <Plan.Trigger aria-label="Schritte" icon={<svg data-testid="chevron" />} />
        </Plan.Header>
      </Plan.Root>,
    );
    expect(screen.getByRole('button', { name: 'Schritte' })).toContainElement(
      screen.getByTestId('chevron'),
    );
    expect(screen.getByTestId('chevron').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Plan streaming', () => {
  it('marks the plan busy and shimmers the title and the description', () => {
    const { container } = render(<Migration streaming />);
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute('aria-busy', 'true');
    expect(root).toHaveAttribute('data-streaming', '');
    expect(screen.getByRole('heading').className).toContain('shimmer__styles.root');
    expect(screen.getByText('Four steps, about ten minutes.').className).toContain(
      'shimmer__styles.root',
    );
  });

  it('does not shimmer after the stream', () => {
    const { container } = render(<Migration />);
    expect(container.firstElementChild).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('heading').className).not.toContain('shimmer__styles.root');
  });
});

describe('Plan style props', () => {
  it('uses the Card look', () => {
    const { container } = render(<Migration />);
    expect((container.firstElementChild as HTMLElement).className).toContain('card__styles.root');
  });

  it('applies sx to every part', () => {
    const { container } = render(
      <Plan.Root sx={testSx.custom} data-testid="root">
        <Plan.Header sx={testSx.custom} data-testid="header">
          <Plan.Title sx={testSx.custom}>Title</Plan.Title>
          <Plan.Description sx={testSx.custom}>Text</Plan.Description>
          <Plan.Trigger sx={testSx.custom} />
        </Plan.Header>
        <Plan.Content>
          <Plan.Step sx={testSx.custom} label="Step" data-testid="step" />
        </Plan.Content>
        <Plan.Footer sx={testSx.custom} data-testid="footer">
          <Plan.Action sx={testSx.custom}>Start</Plan.Action>
        </Plan.Footer>
      </Plan.Root>,
    );
    const custom = atomicClass(testSx.custom);
    for (const id of ['root', 'header', 'step', 'footer']) {
      expect(screen.getByTestId(id)).toHaveClass(custom);
    }
    expect(screen.getByRole('heading')).toHaveClass(custom);
    expect(screen.getByText('Text')).toHaveClass(custom);
    expect(screen.getByRole('button', { name: 'Steps' })).toHaveClass(custom);
    expect(screen.getByRole('button', { name: 'Start' })).toHaveClass(custom);
    expect(container.querySelectorAll(`.${custom}`)).toHaveLength(8);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-header' } as unknown as Record<string, never>;
    render(
      <Plan.Root>
        <Plan.Header {...cast} data-testid="header" />
      </Plan.Root>,
    );
    expect(screen.getByTestId('header')).toHaveClass('my-header');
    expect(screen.getByTestId('header').className).toContain('plan__styles.header');
  });
});
