'use client';

import * as stylex from '@stylexjs/stylex';
import { Button } from '@matixui/components/button';
import { Card } from '@matixui/components/card';
import { Dialog } from '@matixui/components/dialog';
import { Input } from '@matixui/components/input';
import { Select } from '@matixui/components/select';
import { Switch } from '@matixui/components/switch';
import { spacing } from '@matixui/tokens/spacing.stylex';

const styles = stylex.create({
  page: {
    display: 'flex',
    justifyContent: 'center',
    paddingBlock: spacing['12'],
    paddingInline: spacing['4'],
  },
  card: {
    width: '100%',
    maxWidth: '28rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing['4'],
  },
});

const roles = [
  { value: 'designer', label: 'Designer' },
  { value: 'engineer', label: 'Engineer' },
  { value: 'manager', label: 'Manager' },
];

export default function ExamplePage() {
  return (
    <main {...stylex.props(styles.page)}>
      <Card sx={styles.card}>
        <Card.Header>
          <Card.Title>Welcome to matix/ui</Card.Title>
          <Card.Description>A page built with matix components.</Card.Description>
        </Card.Header>
        <Card.Body>
          <div {...stylex.props(styles.form)}>
            <Input placeholder="Your name" aria-label="Your name" />
            <Select options={roles} placeholder="Pick a role" />
            <Switch label="Email me updates" />
            <Dialog.Root>
              <Dialog.Trigger render={<Button />}>Open dialog</Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Backdrop />
                <Dialog.Popup>
                  <Dialog.Title>It works</Dialog.Title>
                  <Dialog.Description>This dialog comes from matix/ui.</Dialog.Description>
                  <Dialog.Close render={<Button variant="outline" />}>Close</Dialog.Close>
                </Dialog.Popup>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </Card.Body>
      </Card>
    </main>
  );
}
