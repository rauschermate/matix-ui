'use client';

import { Plus, ArrowRight, Trash2 } from 'lucide-react';
import { Button } from '@matix/components/button';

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
      <Button variant="destructive">Destructive</Button>
    </div>
  );
}
export const ButtonVariantsCode = `<Button variant="solid">Solid</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="soft">Soft</Button>
<Button variant="link">Link</Button>
<Button variant="destructive">Destructive</Button>`;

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

export function ButtonAsLink() {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Button render={<a href="#as-a-link" />}>Read the guide</Button>
      <Button variant="outline" render={<a href="#as-a-link" />}>
        View changelog
      </Button>
    </div>
  );
}
export const ButtonAsLinkCode = `import Link from 'next/link';

<Button render={<Link href="/docs/introduction" />}>Read the guide</Button>
<Button variant="outline" render={<Link href="/changelog" />}>
  View changelog
</Button>`;
