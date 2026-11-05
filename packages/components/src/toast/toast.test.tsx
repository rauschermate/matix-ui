import { render, screen, act, waitFor } from '../test-utils';
import { axe } from 'vitest-axe';
import { describe, it, expect, vi } from 'vitest';
import { ToastProvider, useToast, createToaster, type ToastOptions } from './toast';

function ToastTrigger({ title = 'Test toast', variant }: { title?: string; variant?: string }) {
  const { toast } = useToast();
  return <button onClick={() => toast({ title, variant: variant as never })}>Show toast</button>;
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}

describe('Toast', () => {
  it('renders ToastProvider without crashing', () => {
    render(
      <Wrapper>
        <div>content</div>
      </Wrapper>,
    );
    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('shows toast when triggered', async () => {
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Hello toast" />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    expect(await screen.findByText('Hello toast')).toBeInTheDocument();
  });

  it('passes axe audit when toast is shown', async () => {
    const { container, user } = render(
      <Wrapper>
        <ToastTrigger title="Accessible toast" />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    await screen.findByText('Accessible toast');
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('dismisses toast on close button click', async () => {
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Dismissible" />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    expect(await screen.findByText('Dismissible')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Dismiss notification'));
    await waitFor(() => {
      expect(screen.queryByText('Dismissible')).not.toBeInTheDocument();
    });
  });

  it('auto-dismisses after duration', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Auto-dismiss" />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    expect(await screen.findByText('Auto-dismiss')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(5001);
    });
    expect(screen.queryByText('Auto-dismiss')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('pauses auto-dismiss while hovered', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Hovered" />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    const toast = (await screen.findByText('Hovered')).closest('[role="dialog"]')!;
    await user.hover(toast);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText('Hovered')).toBeInTheDocument();
    await user.unhover(toast);
    act(() => {
      vi.advanceTimersByTime(5001);
    });
    expect(screen.queryByText('Hovered')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('pauses auto-dismiss while focus is inside', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Focused" />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    await screen.findByText('Focused');
    const close = screen.getByLabelText('Dismiss notification');
    act(() => close.focus());
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText('Focused')).toBeInTheDocument();
    act(() => close.blur());
    act(() => {
      vi.advanceTimersByTime(5001);
    });
    expect(screen.queryByText('Focused')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('renders success variant', async () => {
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Success!" variant="success" />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    expect(await screen.findByText('Success!')).toBeInTheDocument();
  });

  it('renders error variant', async () => {
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Error!" variant="error" />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    expect(await screen.findByText('Error!')).toBeInTheDocument();
  });

  it('throws if useToast is used outside ToastProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => {
      render(<ToastTrigger />);
    }).toThrow('useToast must be used within a ToastProvider');
    consoleSpy.mockRestore();
  });

  it('stacks multiple toasts', async () => {
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Toast 1" />
        <ToastTrigger title="Toast 2" />
      </Wrapper>,
    );
    await user.click(screen.getAllByText('Show toast')[0]);
    await user.click(screen.getAllByText('Show toast')[1]);
    expect(await screen.findByText('Toast 1')).toBeInTheDocument();
    expect(await screen.findByText('Toast 2')).toBeInTheDocument();
  });

  it('runs the action and closes the toast', async () => {
    const onClick = vi.fn();
    function Trigger() {
      const { toast } = useToast();
      return (
        <button onClick={() => toast({ title: 'Deleted', action: { label: 'Undo', onClick } })}>
          Show toast
        </button>
      );
    }
    const { user } = render(
      <Wrapper>
        <Trigger />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText('Deleted')).not.toBeInTheDocument());
  });

  it('renders the action with Button styles', async () => {
    const { user } = render(
      <Wrapper>
        <ToastTrigger title="Plain" />
        <ActionTrigger />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show action toast'));
    const action = await screen.findByRole('button', { name: 'Undo' });
    expect(action).toHaveAttribute('data-variant', 'solid');
    expect(action.className).not.toBe('');
  });

  it('moves a promise toast from loading to success', async () => {
    let resolve!: (value: string) => void;
    const pending = new Promise<string>((r) => (resolve = r));
    function Trigger() {
      const { promise } = useToast();
      return (
        <button
          onClick={() =>
            promise(pending, {
              loading: 'Saving',
              success: (name) => ({ title: `Saved ${name}` }),
              error: 'Failed',
            })
          }
        >
          Show toast
        </button>
      );
    }
    const { user } = render(
      <Wrapper>
        <Trigger />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    expect(await screen.findByText('Saving')).toBeInTheDocument();
    await act(async () => resolve('draft'));
    expect(await screen.findByText('Saved draft')).toBeInTheDocument();
  });

  it('updates an open toast by id', async () => {
    function Trigger() {
      const { toast, update } = useToast();
      return (
        <button
          onClick={() => {
            const id = toast({ title: 'Uploading' });
            update(id, { title: 'Uploaded', variant: 'success' });
          }}
        >
          Show toast
        </button>
      );
    }
    const { user } = render(
      <Wrapper>
        <Trigger />
      </Wrapper>,
    );
    await user.click(screen.getByText('Show toast'));
    expect(await screen.findByText('Uploaded')).toBeInTheDocument();
    expect(screen.queryByText('Uploading')).not.toBeInTheDocument();
  });

  it('opens toasts from a toaster outside React', async () => {
    const toaster = createToaster();
    render(<ToastProvider toaster={toaster} />);
    act(() => {
      toaster.toast({ title: 'From outside' });
    });
    expect(await screen.findByText('From outside')).toBeInTheDocument();
  });

  it('keeps a toast open when duration is Infinity', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const toaster = createToaster();
    render(<ToastProvider toaster={toaster} />);
    const options: ToastOptions = { title: 'Sticky', duration: Infinity };
    act(() => {
      toaster.toast(options);
    });
    await screen.findByText('Sticky');
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(screen.getByText('Sticky')).toBeInTheDocument();
    vi.useRealTimers();
  });
});

function ActionTrigger() {
  const { toast } = useToast();
  return (
    <button onClick={() => toast({ title: 'Archived', action: { label: 'Undo', onClick() {} } })}>
      Show action toast
    </button>
  );
}

it('keeps the toast open when the action calls preventDefault', async () => {
  function Trigger() {
    const { toast } = useToast();
    return (
      <button
        onClick={() =>
          toast({ title: 'Kept', action: { label: 'Retry', onClick: (e) => e.preventDefault() } })
        }
      >
        Show toast
      </button>
    );
  }
  const { user } = render(
    <Wrapper>
      <Trigger />
    </Wrapper>,
  );
  await user.click(screen.getByText('Show toast'));
  await user.click(await screen.findByRole('button', { name: 'Retry' }));
  await new Promise((r) => setTimeout(r, 50));
  expect(screen.getByText('Kept')).toBeInTheDocument();
});

it('restarts the close timer when update sets a duration', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const toaster = createToaster();
  render(<ToastProvider toaster={toaster} />);
  let id = '';
  act(() => {
    id = toaster.toast({ title: 'Uploading', variant: 'loading', duration: Infinity });
  });
  await screen.findByText('Uploading');
  act(() => {
    toaster.update(id, { title: 'Uploaded', variant: 'success', duration: 1000 });
  });
  expect(await screen.findByText('Uploaded')).toBeInTheDocument();
  act(() => {
    vi.advanceTimersByTime(1500);
  });
  await waitFor(() => expect(screen.queryByText('Uploaded')).not.toBeInTheDocument());
  vi.useRealTimers();
});
