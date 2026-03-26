'use client';

import { ToastProvider, useToast } from '@matix/components/toast';
import { Button } from '@matix/components/button';

function ToastTrigger() {
  const { toast } = useToast();
  return (
    <Button
      variant="outline"
      onClick={() => toast({ title: 'Event created', description: 'Friday, March 24, 2026' })}
    >
      Show Toast
    </Button>
  );
}

export function ToastDefault() {
  return (
    <ToastProvider>
      <ToastTrigger />
    </ToastProvider>
  );
}
export const ToastDefaultCode = `import { ToastProvider, useToast } from '@matix/components/toast';

function MyApp() {
  const toast = useToast();

  return (
    <Button onClick={() => toast({
      title: 'Event created',
      description: 'Friday, March 24, 2026',
    })}>
      Show Toast
    </Button>
  );
}

// Wrap your app in ToastProvider
<ToastProvider>
  <MyApp />
</ToastProvider>`;
