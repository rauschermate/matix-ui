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

export const ToastVariantsCode = `const { toast } = useToast();

toast({ title: 'Event has been created' });
toast({ title: 'Be at the area 10 minutes early', variant: 'info' });
toast({ title: 'Event has been created', variant: 'success' });
toast({ title: 'Event start time cannot be earlier than 8am', variant: 'warning' });
toast({ title: 'Event has not been created', variant: 'error' });`;

export const ToastActionCode = `const { toast } = useToast();

toast({
  title: 'Message archived',
  description: 'You can find it in the Archive folder.',
  action: {
    label: 'Undo',
    onClick: () => toast({ title: 'Message restored' }),
  },
});`;

export const ToastPromiseCode = `const { promise } = useToast();

promise(saveReport(), {
  loading: 'Saving…',
  success: (data) => ({ title: \`\${data.name} saved\` }),
  error: (error) => ({ title: 'Could not save', description: error.message }),
});`;

export const ToastPositionsCode = `<ToastProvider position="top-center">
  <App />
</ToastProvider>`;
