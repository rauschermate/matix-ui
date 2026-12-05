'use client';

import { ToastProvider, useToast, type ToastPosition } from '@matixui/components/toast';
import { Button } from '@matixui/components/button';

const row = { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' } as const;

function DefaultTrigger() {
  const { toast } = useToast();
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast({
          title: 'Event has been created',
          description: 'Sunday, December 3, 2026 at 9:00 AM',
        })
      }
    >
      Show toast
    </Button>
  );
}

export function ToastDefault() {
  return <DefaultTrigger />;
}
export const ToastDefaultCode = `import { ToastProvider, useToast } from '@matixui/components/toast';
import { Button } from '@matixui/components/button';

function Demo() {
  const { toast } = useToast();

  return (
    <Button
      variant="outline"
      onClick={() =>
        toast({
          title: 'Event has been created',
          description: 'Sunday, December 3, 2026 at 9:00 AM',
        })
      }
    >
      Show toast
    </Button>
  );
}

// Render ToastProvider once, near the root of your app.
<ToastProvider>
  <Demo />
</ToastProvider>`;

function VariantTriggers() {
  const { toast } = useToast();
  return (
    <div style={row}>
      <Button variant="outline" onClick={() => toast({ title: 'Event has been created' })}>
        Default
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ title: 'Be at the area 10 minutes early', variant: 'info' })}
      >
        Info
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ title: 'Event has been created', variant: 'success' })}
      >
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast({ title: 'Event start time cannot be earlier than 8am', variant: 'warning' })
        }
      >
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ title: 'Event has not been created', variant: 'error' })}
      >
        Error
      </Button>
    </div>
  );
}

export function ToastVariants() {
  return <VariantTriggers />;
}
export const ToastVariantsCode = `const { toast } = useToast();

toast({ title: 'Event has been created' });
toast({ title: 'Be at the area 10 minutes early', variant: 'info' });
toast({ title: 'Event has been created', variant: 'success' });
toast({ title: 'Event start time cannot be earlier than 8am', variant: 'warning' });
toast({ title: 'Event has not been created', variant: 'error' });`;

function ActionTrigger() {
  const { toast } = useToast();
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast({
          title: 'Message archived',
          description: 'You can find it in the Archive folder.',
          action: { label: 'Undo', onClick: () => toast({ title: 'Message restored' }) },
        })
      }
    >
      Archive message
    </Button>
  );
}

export function ToastAction() {
  return <ActionTrigger />;
}
export const ToastActionCode = `const { toast } = useToast();

toast({
  title: 'Message archived',
  description: 'You can find it in the Archive folder.',
  action: {
    label: 'Undo',
    onClick: () => toast({ title: 'Message restored' }),
  },
});`;

function save(fail: boolean) {
  return new Promise<{ name: string }>((resolve, reject) =>
    setTimeout(
      () => (fail ? reject(new Error('Network error')) : resolve({ name: 'Q4 report' })),
      2000,
    ),
  );
}

function PromiseTriggers() {
  const { promise } = useToast();
  const run = (fail: boolean) =>
    promise(save(fail), {
      loading: 'Saving…',
      success: (data) => ({ title: `${data.name} saved` }),
      error: (error) => ({
        title: 'Could not save',
        description: error instanceof Error ? error.message : undefined,
      }),
    }).catch(() => {});
  return (
    <div style={row}>
      <Button variant="outline" onClick={() => run(false)}>
        Save
      </Button>
      <Button variant="outline" onClick={() => run(true)}>
        Save and fail
      </Button>
    </div>
  );
}

export function ToastPromise() {
  return <PromiseTriggers />;
}
export const ToastPromiseCode = `const { promise } = useToast();

promise(saveReport(), {
  loading: 'Saving…',
  success: (data) => ({ title: \`\${data.name} saved\` }),
  error: (error) => ({ title: 'Could not save', description: error.message }),
});`;

const POSITIONS: ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

function PositionTrigger({ position }: { position: ToastPosition }) {
  const { toast } = useToast();
  return (
    <Button variant="outline" onClick={() => toast({ title: `Toast at ${position}` })}>
      {position}
    </Button>
  );
}

export function ToastPositions() {
  return (
    <div style={row}>
      {POSITIONS.map((p) => (
        <ToastProvider key={p} position={p}>
          <PositionTrigger position={p} />
        </ToastProvider>
      ))}
    </div>
  );
}
export const ToastPositionsCode = `<ToastProvider position="top-center">
  <App />
</ToastProvider>`;
