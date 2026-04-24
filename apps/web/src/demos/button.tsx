'use client';

import { Button } from '@matix/components/button';
import { IconButton } from '@matix/components/icon-button';

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3 7h8m0 0L7 3m4 4l-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2.5 4h9M5.5 4V2.5h3V4m-4 0l.5 7.5h4L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ButtonDefault() {
  return <Button variant="solid">Click me</Button>;
}
export const ButtonDefaultCode = `import { Button } from '@matix/components/button';

<Button variant="solid">Click me</Button>`;

export function ButtonVariants() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Button variant="solid">Solid</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="link">Link</Button>
    </div>
  );
}
export const ButtonVariantsCode = `<Button variant="solid">Solid</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="soft">Soft</Button>
<Button variant="link">Link</Button>`;

export function ButtonSizes() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <Button size="xs">Extra Small</Button>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  );
}
export const ButtonSizesCode = `<Button size="xs">Extra Small</Button>
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`;

export function ButtonDisabled() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Button variant="solid" disabled>Solid</Button>
      <Button variant="outline" disabled>Outline</Button>
      <Button variant="ghost" disabled>Ghost</Button>
    </div>
  );
}
export const ButtonDisabledCode = `<Button variant="solid" disabled>Solid</Button>
<Button variant="outline" disabled>Outline</Button>
<Button variant="ghost" disabled>Ghost</Button>`;

export function ButtonWithIcon() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      <Button variant="solid">
        <PlusIcon />
        New project
      </Button>
      <Button variant="outline">
        Continue
        <ArrowRightIcon />
      </Button>
      <Button variant="soft">
        <TrashIcon />
        Delete
      </Button>
    </div>
  );
}
export const ButtonWithIconCode = `<Button variant="solid">
  <PlusIcon />
  New project
</Button>
<Button variant="outline">
  Continue
  <ArrowRightIcon />
</Button>
<Button variant="soft">
  <TrashIcon />
  Delete
</Button>`;

export function ButtonIconOnly() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <IconButton variant="solid" aria-label="Add item">
        <PlusIcon />
      </IconButton>
      <IconButton variant="outline" aria-label="Next">
        <ArrowRightIcon />
      </IconButton>
      <IconButton variant="soft" aria-label="Delete">
        <TrashIcon />
      </IconButton>
      <IconButton variant="ghost" aria-label="Delete">
        <TrashIcon />
      </IconButton>
    </div>
  );
}
export const ButtonIconOnlyCode = `import { IconButton } from '@matix/components/icon-button';

<IconButton variant="solid" aria-label="Add item">
  <PlusIcon />
</IconButton>
<IconButton variant="outline" aria-label="Next">
  <ArrowRightIcon />
</IconButton>
<IconButton variant="ghost" aria-label="Delete">
  <TrashIcon />
</IconButton>`;
