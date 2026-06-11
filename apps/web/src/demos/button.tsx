'use client';

import { Plus, ArrowRight, Trash2 } from 'lucide-react';
import { Button } from '@matix/components/button';
import { IconButton } from '@matix/components/icon-button';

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
      <Button variant="solid" disabled>
        Solid
      </Button>
      <Button variant="outline" disabled>
        Outline
      </Button>
      <Button variant="ghost" disabled>
        Ghost
      </Button>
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
        <Plus size="1em" aria-hidden="true" />
        New project
      </Button>
      <Button variant="outline">
        Continue
        <ArrowRight size="1em" aria-hidden="true" />
      </Button>
      <Button variant="soft">
        <Trash2 size="1em" aria-hidden="true" />
        Delete
      </Button>
    </div>
  );
}
export const ButtonWithIconCode = `import { Plus, ArrowRight, Trash2 } from 'lucide-react';

<Button variant="solid">
  <Plus size="1em" aria-hidden="true" />
  New project
</Button>
<Button variant="outline">
  Continue
  <ArrowRight size="1em" aria-hidden="true" />
</Button>
<Button variant="soft">
  <Trash2 size="1em" aria-hidden="true" />
  Delete
</Button>`;

export function ButtonIconOnly() {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <IconButton variant="solid" aria-label="Add item">
        <Plus size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="outline" aria-label="Next">
        <ArrowRight size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="soft" aria-label="Delete">
        <Trash2 size="1em" aria-hidden="true" />
      </IconButton>
      <IconButton variant="ghost" aria-label="Delete">
        <Trash2 size="1em" aria-hidden="true" />
      </IconButton>
    </div>
  );
}
export const ButtonIconOnlyCode = `import { Plus, ArrowRight, Trash2 } from 'lucide-react';
import { IconButton } from '@matix/components/icon-button';

<IconButton variant="solid" aria-label="Add item">
  <Plus size="1em" aria-hidden="true" />
</IconButton>
<IconButton variant="outline" aria-label="Next">
  <ArrowRight size="1em" aria-hidden="true" />
</IconButton>
<IconButton variant="ghost" aria-label="Delete">
  <Trash2 size="1em" aria-hidden="true" />
</IconButton>`;
