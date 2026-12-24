---
title: Performance
description: Virtualization for large collections, bundle budgets, tree-shaking, SSR performance, profiling with React DevTools, and bundle analysis.
---

matix/ui is built around the principle that performance is a feature, not an afterthought. This guide covers the performance characteristics of the library, what the CI system enforces, and what you need to do when building UIs with large collections or tight bundle budgets.

---

## Bundle Budgets

Every matix/ui component has a hard bundle size budget: **5 KB gzipped per component** (excluding peer dependencies: React, StyleX, and Base UI). DatePicker and DateRangePicker have a budget of 6 KB. An AI Element is measured on its own code, without the matix components that it reuses. If a component exceeds this budget, CI fails and the PR cannot merge.

| Package                       | Budget (minified + gzipped)                                     |
| ----------------------------- | --------------------------------------------------------------- |
| `@matixui/tokens`             | 0 KB (compiles away entirely)                                   |
| `@matixui/core`               | < 2.5 KB                                                        |
| Any single component          | < 5 KB                                                          |
| `@matixui/charts` (per chart) | < 5 KB each; 38 KB for all charts and the shared engine         |
| Full library (all components) | < 1.55 KB × number of components + 2 KB × number of AI Elements |

This budget is enforced in CI by analyzing the tsdown output after every build:

```yaml
# .github/workflows/ci.yml
- name: Build all packages
  run: bun run build

- name: Check bundle sizes
  run: node scripts/check-bundle-size.mjs
  # Fails if any package, component, or chart exceeds its budget
```

Run `bun run check-size` after a build to see the same report on your machine before you open a PR.

### Why the budget matters

Peer dependencies (React, StyleX, Base UI) are shared across all components. The per-component budget measures only the code your component adds on top of those shared dependencies. If Button is 2 KB and Dialog is 4 KB, a consumer who imports both pays only **6 KB total** — not 6 KB + however large React and Base UI are (those were already there).

---

## Tree-Shaking: Per-Component Imports

matix/ui publishes each component as a separate entry point. Always import from the component's entry point, not from the package barrel.

```tsx
// ✓ GOOD — imports only the Button module
import { Button } from '@matixui/components/button';

// ✓ GOOD — imports only the Badge module
import { Badge } from '@matixui/components/badge';

// ✗ AVOID — may pull in all components depending on bundler and tree-shaking
import { Button, Badge } from '@matixui/components';
```

The tsdown config generates separate entry points for every component:

```tsx
// packages/components/tsdown.config.ts (abbreviated)
const entry: Record<string, string> = { index: 'src/index.ts' };

// One entry per folder: button/index, badge/index, dialog/index, …
for (const name of readdirSync('src')) {
  const file = `src/${name}/index.ts`;
  if (existsSync(file)) entry[`${name}/index`] = file;
}

export default defineConfig({
  entry,
  format: 'esm',
  deps: {
    neverBundle: ['react', 'react-dom', '@stylexjs/stylex', '@base-ui/react' /* … */],
  },
});
```

When you import from `@matixui/components/button`, your bundler only processes that entry point and its transitive imports. No other component code is included.

Also ensure `sideEffects` is set correctly in `package.json` so the CSS file is preserved but JS modules can be tree-shaken:

```json
// packages/components/package.json
{
  "sideEffects": ["*.css"]
}
```

---

## SSR Performance: Server vs Client Components

matix/ui explicitly categorizes every component by whether it requires client-side JavaScript. Using server components where possible is the single highest-leverage performance optimization.

### Components with zero client JavaScript (RSC-safe)

These components have no `"use client"` directive. They render entirely on the server and ship no JavaScript to the browser:

```tsx
// These components are RSC-safe — no client bundle impact
import { Badge }         from '@matixui/components/badge';
import { Separator }     from '@matixui/components/separator';
import { Skeleton }      from '@matixui/components/skeleton';
import { Spinner }       from '@matixui/components/spinner';
import { Avatar }        from '@matixui/components/avatar';
import { VisuallyHidden } from '@matixui/components/visually-hidden';
import { Kbd }           from '@matixui/components/kbd';
import { Code }          from '@matixui/components/code';
import { Card }          from '@matixui/components/card';
import { AlertBanner }   from '@matixui/components/alert-banner';
import { Table }         from '@matixui/components/table';
```

### Minimizing the client boundary

Keep the `"use client"` boundary as low as possible in the component tree. Wrap only what needs interactivity:

```tsx
// ✗ BAD — entire page is a client component because of one button
'use client';

export default function ProductPage({ product }) {
  return (
    <div>
      <h1>{product.name}</h1>          {/* didn't need to be client */}
      <Badge variant="soft">New</Badge> {/* didn't need to be client */}
      <Button onClick={addToCart}>Add to cart</Button>
    </div>
  );
}

// ✓ GOOD — only the interactive part is a client component
// app/product/page.tsx (server component)
import { Badge } from '@matixui/components/badge';
import { AddToCartButton } from './add-to-cart-button';  // client component

export default function ProductPage({ product }) {
  return (
    <div>
      <h1>{product.name}</h1>
      <Badge variant="soft">New</Badge>
      <AddToCartButton productId={product.id} />
    </div>
  );
}

// app/product/add-to-cart-button.tsx
'use client';
import { Button } from '@matixui/components/button';

export function AddToCartButton({ productId }: { productId: string }) {
  return (
    <Button onClick={() => addToCart(productId)}>Add to cart</Button>
  );
}
```

### Compound client components in a Server Component

A Server Component cannot read a property of a client component. Thus `<Tabs.Root>` is `undefined` in a Server Component. Each part of a client compound, such as Accordion, Dialog, Menu, Tabs, and the AI Elements, is also a named export: `Tabs.Root` is `TabsRoot`. Use the named parts in a Server Component:

```tsx
// app/settings/page.tsx (server component)
import { TabsRoot, TabsList, TabsTab, TabsPanel } from '@matixui/components/tabs';

export default function SettingsPage() {
  return (
    <TabsRoot defaultValue="profile">
      <TabsList>
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="billing">Billing</TabsTab>
      </TabsList>
      <TabsPanel value="profile">…</TabsPanel>
      <TabsPanel value="billing">…</TabsPanel>
    </TabsRoot>
  );
}
```

### Lighthouse targets for the docs site

matix/ui's own documentation site targets a Lighthouse Performance score of 100, with FCP < 0.8s and Time to Interactive < 1.5s on 3G. Because MDX pages are server-rendered and only interactive previews hydrate on the client, the TBT for static content pages is 0ms.

---

## Virtualization for Large Collections

matix/ui does not guarantee performance for large collections (>100 items) without virtualization. Select, Combobox, Menu, and DataTable render all items to the DOM by default — which is correct for the common case. For larger collections, use `@tanstack/react-virtual` with Base UI's Combobox or with DataTable.

### Virtualized Select

Do not virtualize a Select. Base UI has no virtualized mode for it, so the arrow keys cannot reach the options that are not in the DOM. For more than 100 options, use the virtualized Combobox below.

### Virtualized Combobox

The matix Combobox renders each matching option. For a long list, build the combobox on Base UI, which has a `virtualized` prop. Base UI parts have no styles, so add your own.

```tsx
import { useRef } from 'react';
import { Combobox } from '@base-ui/react/combobox';
import { useVirtualizer, type Virtualizer } from '@tanstack/react-virtual';

interface Option {
  value: string;
  label: string;
}

type ListVirtualizer = Virtualizer<HTMLDivElement, Element>;

export function VirtualizedCombobox({ options }: { options: Option[] }) {
  const virtualizerRef = useRef<ListVirtualizer>(null);

  return (
    <Combobox.Root
      virtualized
      items={options}
      onItemHighlighted={(option, { reason, index }) => {
        if (option && reason !== 'pointer') virtualizerRef.current?.scrollToIndex(index);
      }}
    >
      <Combobox.Input aria-label="Item" placeholder="Search…" />
      <Combobox.Portal>
        <Combobox.Positioner>
          <Combobox.Popup>
            <Combobox.Empty>No options found.</Combobox.Empty>
            <Combobox.List>
              <VirtualOptions virtualizerRef={virtualizerRef} />
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

function VirtualOptions({
  virtualizerRef,
}: {
  virtualizerRef: React.RefObject<ListVirtualizer | null>;
}) {
  const filtered = Combobox.useFilteredItems<Option>();
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer<HTMLDivElement, Element>({
    count: filtered.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 36,
    overscan: 5,
  });
  virtualizerRef.current = virtualizer;

  if (filtered.length === 0) return null;

  return (
    <div ref={scrollRef} style={{ height: 300, overflow: 'auto' }}>
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((row) => (
          <Combobox.Item
            key={filtered[row.index].value}
            index={row.index}
            value={filtered[row.index]}
            aria-setsize={filtered.length}
            aria-posinset={row.index + 1}
            style={{
              position: 'absolute',
              top: 0,
              transform: `translateY(${row.start}px)`,
              height: row.size,
              width: '100%',
            }}
          >
            {filtered[row.index].label}
          </Combobox.Item>
        ))}
      </div>
    </div>
  );
}
```

The list is a separate component because it must mount with the popup. If `useVirtualizer` runs in the parent, it finds no scroll element and renders no rows.

### Virtualized Menu

Do not virtualize a Menu, for the same reason as a Select. A menu with more than 100 actions is also hard to scan. Use submenus, or the virtualized Combobox above.

### DataTable with TanStack Virtual

DataTable is an integration point for TanStack Table. For large datasets, combine TanStack Table's row model with TanStack Virtual's row virtualizer. The example below uses a plain table. To keep the matix styles, use the `renderBody` prop, as in the [DataTable example](/docs/data-table#row-virtualization-with-tanstack-react-virtual).

```tsx
import { useRef } from 'react';
import {
  columnVisibilityFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';

interface Row {
  id: string;
  name: string;
  email: string;
  status: string;
}

const features = tableFeatures({ columnVisibilityFeature });

const columns: ColumnDef<typeof features, Row>[] = [
  { accessorKey: 'name',   header: 'Name'   },
  { accessorKey: 'email',  header: 'Email'  },
  { accessorKey: 'status', header: 'Status' },
];

function VirtualizedDataTable({ data }: { data: Row[] }) {
  const table = useTable({ features, data, columns });

  const { rows } = table.getRowModel();
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 10,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? virtualizer.getTotalSize() - virtualItems[virtualItems.length - 1].end
      : 0;

  return (
    <div ref={parentRef} style={{ height: 500, overflow: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} style={{ textAlign: 'left', padding: '8px' }}>
                  {String(header.column.columnDef.header)}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {paddingTop > 0 && (
            <tr><td style={{ height: paddingTop }} colSpan={columns.length} /></tr>
          )}
          {virtualItems.map((vRow) => {
            const row = rows[vRow.index];
            return (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} style={{ padding: '8px' }}>
                    {String(cell.getValue())}
                  </td>
                ))}
              </tr>
            );
          })}
          {paddingBottom > 0 && (
            <tr><td style={{ height: paddingBottom }} colSpan={columns.length} /></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
```

---

## Profiling with React DevTools

Use the React DevTools Profiler to identify which components re-render unnecessarily. matix/ui components are designed to minimize re-renders — if you see a matix component re-rendering without a prop change, check the options you're passing.

### Common causes of unnecessary re-renders

```tsx
// ✗ BAD — new object reference on every render triggers re-render
function Page() {
  return (
    <Select
      options={[{ value: '1', label: 'A' }, { value: '2', label: 'B' }]}
    //         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    // New array created every render — Select sees a new prop and re-renders
    />
  );
}

// ✓ GOOD — stable reference
const OPTIONS = [{ value: '1', label: 'A' }, { value: '2', label: 'B' }];

function Page() {
  return <Select options={OPTIONS} />;
}

// ✓ GOOD — memoize when options are dynamic
function Page({ data }) {
  const options = useMemo(
    () => data.map((d) => ({ value: d.id, label: d.name })),
    [data],
  );
  return <Select options={options} />;
}
```

### Using the Profiler

1. Open Chrome DevTools → React DevTools (install extension if needed)
2. Click the **Profiler** tab
3. Click **Record**, interact with your UI, click **Stop**
4. Inspect the flame graph — look for components highlighted in yellow/orange (re-rendered)
5. Click any component to see _why_ it re-rendered (props/state change)

The matix/ui component benchmarks run in CI via Vitest to catch render-time regressions automatically:

```tsx
// button/button.bench.tsx (abbreviated)
import { describe, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from './button';

describe('Button SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('render solid md button to HTML', () => {
        renderToStaticMarkup(<Button variant="solid" size="md">Click me</Button>);
      }),
      bench('render all sizes', () => {
        const sizes = ['xs', 'sm', 'md', 'lg'] as const;
        for (const size of sizes) {
          renderToStaticMarkup(<Button size={size}>Button</Button>);
        }
      }),
    );
  });
});
```

---

## Bundle Analysis

To analyze the bundle size of your application and identify large dependencies, use one of these tools:

### Next.js Bundle Analyzer

```bash
bun add -d @next/bundle-analyzer
```

```ts
// next.config.ts
import withBundleAnalyzer from '@next/bundle-analyzer';

const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

export default withAnalyzer({});
```

The analyzer reads webpack builds only, and Next.js 16 builds with Turbopack by default. Pass `--webpack`:

```bash
ANALYZE=true bunx next build --webpack
# Opens bundle visualizer in browser automatically
```

### bundlephobia for individual packages

Visit bundlephobia.com and enter any `@matixui/*` package name to see its minified + gzipped size and its install size tree.

### Manual size check with gzip

An entry file such as `dist/button/index.js` only re-exports shared chunks, so its own size tells you nothing. The size script follows the imports and adds up each file:

```bash
# After building @matixui/components:
bun run check-size | grep button
```

---

## Summary

| Concern                        | Recommendation                                                           |
| ------------------------------ | ------------------------------------------------------------------------ |
| Large collections (>100 items) | Use `@tanstack/react-virtual` with Base UI's Combobox and with DataTable |
| Bundle size                    | Import from component entry points, not the barrel                       |
| SSR performance                | Use server components (Badge, Skeleton, Separator, etc.) where possible  |
| Re-render prevention           | Stabilize object/array props with `useMemo` or module-level constants    |
| CI enforcement                 | 5 KB per-component budget blocks merge if exceeded                       |
| Profiling                      | React DevTools Profiler + Vitest benchmarks in CI                        |
