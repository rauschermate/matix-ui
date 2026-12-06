'use client';

import { Button } from '@matixui/components/button';

// A client component: Button detects a link from the `render` element, and that
// check fails on an element that crosses the server and client boundary.
export function BlockNav({ items }: { items: { id: string; title: string }[] }) {
  return (
    <nav aria-label="Blocks" className="block-stack-nav">
      {items.map((item) => (
        <Button key={item.id} variant="ghost" size="sm" render={<a href={`#${item.id}`} />}>
          {item.title}
        </Button>
      ))}
    </nav>
  );
}
