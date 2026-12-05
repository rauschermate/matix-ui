'use client';

import { Plus, ArrowRight, Trash2 } from 'lucide-react';
import { Button } from '@matixui/components/button';
import * as stylex from '@stylexjs/stylex';
import { layout } from './layout.styles';

export function ButtonDefault() {
  return <Button variant="solid">Click me</Button>;
}
export const ButtonDefaultCode = `import { Button } from '@matixui/components/button';

<Button variant="solid">Click me</Button>`;

export function ButtonVariants() {
  return (
    <div {...stylex.props(layout.flex, layout.gap2, layout.wrap)}>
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
    <div {...stylex.props(layout.flex, layout.gap2, layout.items_center, layout.wrap)}>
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
    <div {...stylex.props(layout.flex, layout.gap2, layout.wrap)}>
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
    <div {...stylex.props(layout.flex, layout.gap2, layout.wrap, layout.items_center)}>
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
    <div {...stylex.props(layout.flex, layout.gap2, layout.wrap)}>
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
