import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import userEvent from '@testing-library/user-event';
import * as stylex from '@stylexjs/stylex';
import { atomicClass, render, screen } from '../test-utils';
import { rulesFor, stylexRules } from '../test-stylex';
import { Tool } from '../tool/tool';
import { Confirmation, type ConfirmationState } from './confirmation';

const testSx = stylex.create({ custom: { color: 'red' } });

async function rules() {
  return stylexRules(require.resolve('./confirmation.styles.ts'));
}

function Request({ state }: { state: ConfirmationState }) {
  return (
    <Confirmation.Root state={state}>
      <Confirmation.Title>Delete 3 files?</Confirmation.Title>
      <Confirmation.Request>The agent wants to delete the old build.</Confirmation.Request>
      <Confirmation.Accepted>You approved this.</Confirmation.Accepted>
      <Confirmation.Rejected>You denied this.</Confirmation.Rejected>
      <Confirmation.Actions>
        <Confirmation.Action>Deny</Confirmation.Action>
        <Confirmation.Action variant="solid">Approve</Confirmation.Action>
      </Confirmation.Actions>
    </Confirmation.Root>
  );
}

function Decide() {
  const [state, setState] = useState<ConfirmationState>('approval-requested');
  return (
    <Confirmation.Root state={state}>
      <Confirmation.Title>Delete 3 files?</Confirmation.Title>
      <Confirmation.Request>The agent wants to delete the old build.</Confirmation.Request>
      <Confirmation.Accepted>You approved this.</Confirmation.Accepted>
      <Confirmation.Rejected>You denied this.</Confirmation.Rejected>
      <Confirmation.Actions>
        <Confirmation.Action onClick={() => setState('denied')}>Deny</Confirmation.Action>
        <Confirmation.Action variant="solid" onClick={() => setState('approved')}>
          Approve
        </Confirmation.Action>
      </Confirmation.Actions>
    </Confirmation.Root>
  );
}

// jsdom loads no StyleX CSS, so each part's visibility is checked through the
// rule that shows it in one state and the attribute on the root.
async function shownIn(text: string) {
  const css = rulesFor(screen.getByText(text).closest('[data-confirmation]')!, await rules());
  return [...css.matchAll(/\[data-state="([a-z-]+)"\][^{]*\{display:(?:block|flex)/g)].map(
    (match) => match[1],
  );
}

describe('Confirmation', () => {
  it('is a group named by its title', () => {
    render(<Request state="approval-requested" />);
    expect(screen.getByRole('group', { name: 'Delete 3 files?' })).toHaveAttribute(
      'data-state',
      'approval-requested',
    );
  });

  it.each<ConfirmationState>(['approval-requested', 'approved', 'denied'])(
    'marks the root with the %s state',
    (state) => {
      render(<Request state={state} />);
      expect(screen.getByRole('group')).toHaveAttribute('data-state', state);
    },
  );

  it('shows each part only in its own state', async () => {
    render(<Request state="approval-requested" />);
    expect(await shownIn('The agent wants to delete the old build.')).toEqual([
      'approval-requested',
    ]);
    expect(await shownIn('You approved this.')).toEqual(['approved']);
    expect(await shownIn('You denied this.')).toEqual(['denied']);
    expect(await shownIn('Approve')).toEqual(['approval-requested']);
  });

  it('hides the state parts by default', async () => {
    render(<Request state="approved" />);
    for (const text of ['The agent wants to delete the old build.', 'You approved this.']) {
      const part = screen.getByText(text).closest('[data-confirmation]')!;
      expect(rulesFor(part, await rules())).toMatch(/^\.[a-z0-9]+\{display:none/m);
    }
  });

  it('puts the request and each result in a polite status region', () => {
    render(<Request state="approval-requested" />);
    const regions = screen.getAllByRole('status');
    expect(regions).toHaveLength(3);
    expect(regions[0]).toHaveTextContent('The agent wants to delete the old build.');
    expect(regions[1]).toHaveTextContent('You approved this.');
    expect(regions[2]).toHaveTextContent('You denied this.');
  });

  it('keeps the regions in the tree after a decision', async () => {
    const user = userEvent.setup();
    render(<Decide />);
    const before = screen.getAllByRole('status');
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(screen.getAllByRole('status')).toEqual(before);
    expect(screen.getByRole('group')).toHaveAttribute('data-state', 'approved');
  });

  it('renders the actions as small buttons, outline unless set', () => {
    render(<Request state="approval-requested" />);
    const deny = screen.getByRole('button', { name: 'Deny' });
    const approve = screen.getByRole('button', { name: 'Approve' });
    expect(deny).toHaveAttribute('data-size', 'sm');
    expect(deny).toHaveAttribute('data-variant', 'outline');
    expect(approve).toHaveAttribute('data-variant', 'solid');
  });

  it('hides the result icons from assistive technology', () => {
    render(<Request state="approved" />);
    const accepted = screen.getByText('You approved this.').closest('[data-confirmation]')!;
    expect(accepted.querySelector('svg')!.parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders a custom result icon', () => {
    render(
      <Confirmation.Root state="denied">
        <Confirmation.Title>Run it?</Confirmation.Title>
        <Confirmation.Rejected icon={<svg data-testid="icon" />}>Denied</Confirmation.Rejected>
      </Confirmation.Root>,
    );
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Confirmation focus', () => {
  it('moves focus to the group after Approve', async () => {
    const user = userEvent.setup();
    render(<Decide />);
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(screen.getByRole('group', { name: 'Delete 3 files?' })).toHaveFocus();
  });

  it('moves focus to the group after Deny with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Decide />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Deny' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('group')).toHaveAttribute('data-state', 'denied');
    expect(screen.getByRole('group')).toHaveFocus();
  });

  it('leaves focus alone when it is outside the actions', () => {
    const { rerender } = render(
      <>
        <input aria-label="Message" />
        <Request state="approval-requested" />
      </>,
    );
    const input = screen.getByRole('textbox');
    input.focus();
    rerender(
      <>
        <input aria-label="Message" />
        <Request state="approved" />
      </>,
    );
    expect(input).toHaveFocus();
  });

  it('keeps the group out of the tab order', () => {
    render(<Request state="approved" />);
    expect(screen.getByRole('group')).toHaveAttribute('tabindex', '-1');
  });

  it('forwards a ref to the fieldset', () => {
    let node: HTMLFieldSetElement | null = null;
    render(
      <Confirmation.Root
        state="approved"
        ref={(el) => {
          node = el;
        }}
      >
        <Confirmation.Title>Run it?</Confirmation.Title>
      </Confirmation.Root>,
    );
    expect(node).toBeInstanceOf(HTMLFieldSetElement);
  });
});

describe('Confirmation in a Tool', () => {
  it('runs the tool after Approve', async () => {
    const user = userEvent.setup();
    function Flow() {
      const [approved, setApproved] = useState(false);
      return (
        <Tool.Root state={approved ? 'output-available' : 'approval-requested'}>
          <Tool.Trigger name="delete_files" />
          <Tool.Content>
            <Tool.Input input={{ paths: ['build/'] }} />
            <Confirmation.Root state={approved ? 'approved' : 'approval-requested'}>
              <Confirmation.Title>Delete the build folder?</Confirmation.Title>
              <Confirmation.Accepted>Approved</Confirmation.Accepted>
              <Confirmation.Actions>
                <Confirmation.Action variant="solid" onClick={() => setApproved(true)}>
                  Approve
                </Confirmation.Action>
              </Confirmation.Actions>
            </Confirmation.Root>
            <Tool.Output output={approved ? { deleted: 3 } : undefined} />
          </Tool.Content>
        </Tool.Root>
      );
    }
    render(<Flow />);
    expect(
      screen.getByRole('button', { name: /^Needs approval,\s?delete_files$/ }),
    ).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(screen.getByRole('button', { name: /^Completed,\s?delete_files$/ })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Result' })).toHaveTextContent('"deleted": 3');
    expect(screen.getByRole('group', { name: 'Delete the build folder?' })).toHaveFocus();
  });
});

describe('Confirmation accessibility', () => {
  it.each<ConfirmationState>(['approval-requested', 'approved', 'denied'])(
    'has no accessibility violations in the %s state',
    async (state) => {
      const { container } = render(<Request state={state} />);
      expect(await axe(container)).toHaveNoViolations();
    },
  );
});

describe('Confirmation styles', () => {
  it('applies sx to every part', () => {
    render(
      <Confirmation.Root state="approval-requested" sx={testSx.custom}>
        <Confirmation.Title sx={testSx.custom}>Title</Confirmation.Title>
        <Confirmation.Request sx={testSx.custom}>Request</Confirmation.Request>
        <Confirmation.Accepted sx={testSx.custom}>Accepted</Confirmation.Accepted>
        <Confirmation.Rejected sx={testSx.custom}>Rejected</Confirmation.Rejected>
        <Confirmation.Actions sx={testSx.custom} data-testid="actions">
          <Confirmation.Action sx={testSx.custom}>Approve</Confirmation.Action>
        </Confirmation.Actions>
      </Confirmation.Root>,
    );
    const custom = atomicClass(testSx.custom);
    expect(screen.getByRole('group')).toHaveClass(custom);
    expect(screen.getByText('Title')).toHaveClass(custom);
    expect(screen.getByText('Request')).toHaveClass(custom);
    expect(screen.getByText('Accepted').closest('[data-confirmation]')).toHaveClass(custom);
    expect(screen.getByText('Rejected').closest('[data-confirmation]')).toHaveClass(custom);
    expect(screen.getByTestId('actions')).toHaveClass(custom);
    expect(screen.getByRole('button')).toHaveClass(custom);
  });

  it('keeps its own classes next to an incoming className', () => {
    const cast = { className: 'my-root' } as unknown as Record<string, never>;
    render(
      <Confirmation.Root state="approved" {...cast}>
        <Confirmation.Title>Title</Confirmation.Title>
      </Confirmation.Root>,
    );
    const root = screen.getByRole('group');
    expect(root).toHaveClass('my-root');
    expect(root.className).toContain('confirmation__styles.root');
  });

  it('animates the result in, with a fade only under reduced motion', async () => {
    render(<Request state="approved" />);
    const accepted = screen.getByText('You approved this.').closest('[data-confirmation]')!;
    const css = rulesFor(accepted, await rules());
    expect(css).toMatch(/animation-name:/);
    expect(css).toMatch(/reduce\)[^{]*\{[^}]*animation-name:/);
  });
});
