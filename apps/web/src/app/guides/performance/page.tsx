import { CodeBlock } from '@/components/code-block';
import { Table } from '@matixui/components/table';
import { Separator } from '@matixui/components/separator';

export const metadata = {
  title: 'Performance — matix/ui',
  description:
    'Virtualization for large collections, bundle budgets, tree-shaking, SSR performance, profiling with React DevTools, and bundle analysis.',
};

export default function PerformancePage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Performance</h1>
        <p className="docs-description">
          Virtualization for large collections, bundle budgets, tree-shaking, SSR performance,
          profiling with React DevTools, and bundle analysis.
        </p>
      </header>

      <div className="md-content">
        <p className="md-p">
          matix/ui is built around the principle that performance is a feature, not an afterthought.
          This guide covers the performance characteristics of the library, what the CI system
          enforces, and what you need to do when building UIs with large collections or tight bundle
          budgets.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Bundle Budgets</h2>
        <p className="md-p">
          Every matix/ui component has a hard bundle size budget:{' '}
          <strong>5 KB gzipped per component</strong> (excluding peer dependencies: React, StyleX,
          and Base UI). If a component exceeds this budget, CI fails and the PR cannot merge.
        </p>

        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Package</Table.Header>
                <Table.Header>Budget (minified + gzipped)</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">@matixui/tokens</code>
                </Table.Cell>
                <Table.Cell>0 KB (compiles away entirely)</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">@matixui/core</code>
                </Table.Cell>
                <Table.Cell>&lt; 2.5 KB</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Any single component</Table.Cell>
                <Table.Cell>&lt; 5 KB</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <code className="md-inline-code">@matixui/charts</code> (per chart)
                </Table.Cell>
                <Table.Cell>
                  &lt; 5 KB each; 37.5 KB for all charts and the shared engine
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Full library (all components)</Table.Cell>
                <Table.Cell>&lt; 1.5 KB × number of components</Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>

        <p className="md-p">
          This budget is enforced in CI by analyzing the tsdown output after every build:
        </p>

        <CodeBlock>{`# .github/workflows/ci.yml
- name: Build all packages
  run: bun run build

- name: Check bundle sizes
  run: node scripts/check-bundle-size.mjs
  # Fails if any package, component, or chart exceeds its budget`}</CodeBlock>

        <p className="md-p">
          Run <code className="md-inline-code">bun run check-size</code> after a build to see the
          same report on your machine before you open a PR.
        </p>

        <h3 className="md-h3">Why the budget matters</h3>
        <p className="md-p">
          Peer dependencies (React, StyleX, Base UI) are shared across all components. The
          per-component budget measures only the code your component adds on top of those shared
          dependencies. If Button is 2 KB and Dialog is 4 KB, a consumer who imports both pays only{' '}
          <strong>6 KB total</strong> — not 6 KB + however large React and Base UI are (those were
          already there).
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Tree-Shaking: Per-Component Imports</h2>
        <p className="md-p">
          matix/ui publishes each component as a separate entry point. Always import from the
          component's entry point, not from the package barrel.
        </p>

        <CodeBlock>{`// ✓ GOOD — imports only the Button module
import { Button } from '@matixui/components/button';

// ✓ GOOD — imports only the Badge module
import { Badge } from '@matixui/components/badge';

// ✗ AVOID — may pull in all components depending on bundler and tree-shaking
import { Button, Badge } from '@matixui/components';`}</CodeBlock>

        <p className="md-p">
          The tsdown config generates separate entry points for every component:
        </p>

        <CodeBlock>{`// packages/components/tsdown.config.ts
export default defineConfig({
  entry: {
    'button/index': 'src/button/index.ts',
    'badge/index':  'src/badge/index.ts',
    'dialog/index': 'src/dialog/index.ts',
    // one entry per component
  },
  format: 'esm',
  external: ['react', 'react-dom', '@stylexjs/stylex', '@base-ui/react'],
});`}</CodeBlock>

        <p className="md-p">
          When you import from <code className="md-inline-code">@matixui/components/button</code>,
          your bundler only processes that entry point and its transitive imports. No other
          component code is included.
        </p>

        <p className="md-p">
          Also ensure <code className="md-inline-code">sideEffects</code> is set correctly in{' '}
          <code className="md-inline-code">package.json</code> so the CSS file is preserved but JS
          modules can be tree-shaken:
        </p>

        <CodeBlock>{`// packages/components/package.json
{
  "sideEffects": ["*.css"]
}`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">SSR Performance: Server vs Client Components</h2>
        <p className="md-p">
          matix/ui explicitly categorizes every component by whether it requires client-side
          JavaScript. Using server components where possible is the single highest-leverage
          performance optimization.
        </p>

        <h3 className="md-h3">Components with zero client JavaScript (RSC-safe)</h3>
        <p className="md-p">
          These components have no <code className="md-inline-code">"use client"</code> directive.
          They render entirely on the server and ship no JavaScript to the browser:
        </p>

        <CodeBlock>{`// These components are RSC-safe — no client bundle impact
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
import { Table }         from '@matixui/components/table';`}</CodeBlock>

        <h3 className="md-h3">Minimizing the client boundary</h3>
        <p className="md-p">
          Keep the <code className="md-inline-code">"use client"</code> boundary as low as possible
          in the component tree. Wrap only what needs interactivity:
        </p>

        <CodeBlock>{`// ✗ BAD — entire page is a client component because of one button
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
}`}</CodeBlock>

        <h3 className="md-h3">Compound client components in a Server Component</h3>
        <p className="md-p">
          A Server Component cannot read a property of a client component. Thus{' '}
          <code className="md-inline-code">{'<Tabs.Root>'}</code> is{' '}
          <code className="md-inline-code">undefined</code> in a Server Component. Each part of a
          client compound (Accordion, AlertDialog, Collapsible, Dialog, Drawer, Menu,
          NavigationMenu, Popover, ScrollArea, Tabs, Tooltip) is also a named export. Use the named
          parts in a Server Component:
        </p>

        <CodeBlock>{`// app/settings/page.tsx (server component)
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
}`}</CodeBlock>

        <h3 className="md-h3">Lighthouse targets for the docs site</h3>
        <p className="md-p">
          matix/ui's own documentation site targets a Lighthouse Performance score of 100, with FCP
          &lt; 0.8s and Time to Interactive &lt; 1.5s on 3G. Because MDX pages are server-rendered
          and only interactive previews hydrate on the client, the TBT for static content pages is
          0ms.
        </p>

        <Separator spacing="xl" />

        <h2 className="md-h2">Virtualization for Large Collections</h2>
        <p className="md-p">
          matix/ui does not guarantee performance for large collections (&gt;100 items) without
          virtualization. Select, Combobox, Menu, and DataTable render all items to the DOM by
          default — which is correct for the common case. For larger collections, use{' '}
          <code className="md-inline-code">@tanstack/react-virtual</code>.
        </p>

        <h3 className="md-h3">Virtualized Select</h3>

        <CodeBlock>{`import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Select } from '@matixui/components/select';

interface Item {
  id: string;
  label: string;
}

function VirtualizedSelect({ items }: { items: Item[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 36,
    overscan: 5,
  });

  return (
    <Select.Root>
      <Select.Trigger>Choose an item…</Select.Trigger>
      <Select.Portal>
        <Select.Positioner>
          <Select.Popup>
            <div ref={parentRef} style={{ height: 300, overflow: 'auto' }}>
              <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
                {virtualizer.getVirtualItems().map((vItem) => {
                  const item = items[vItem.index];
                  return (
                    <Select.Option
                      key={item.id}
                      value={item.id}
                      style={{
                        position: 'absolute',
                        top: 0,
                        transform: \`translateY(\${vItem.start}px)\`,
                        height: vItem.size,
                        width: '100%',
                      }}
                    >
                      {item.label}
                    </Select.Option>
                  );
                })}
              </div>
            </div>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}`}</CodeBlock>

        <h3 className="md-h3">Virtualized Combobox</h3>

        <CodeBlock>{`import { useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Combobox } from '@matixui/components/combobox';

function VirtualizedCombobox({
  items,
  query,
  onQueryChange,
}: {
  items: Item[];
  query: string;
  onQueryChange: (q: string) => void;
}) {
  const filtered = useMemo(
    () => items.filter((item) =>
      item.label.toLowerCase().includes(query.toLowerCase())
    ),
    [items, query],
  );

  const parentRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 36,
    overscan: 5,
  });

  return (
    <Combobox.Root value={query} onValueChange={onQueryChange}>
      <Combobox.Input placeholder="Search…" />
      <Combobox.Portal>
        <Combobox.Positioner>
          <Combobox.Popup>
            <div ref={parentRef} style={{ height: 300, overflow: 'auto' }}>
              <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
                {virtualizer.getVirtualItems().map((vItem) => {
                  const item = filtered[vItem.index];
                  return (
                    <Combobox.Option
                      key={item.id}
                      value={item.id}
                      style={{
                        position: 'absolute',
                        top: 0,
                        transform: \`translateY(\${vItem.start}px)\`,
                        height: vItem.size,
                        width: '100%',
                      }}
                    >
                      {item.label}
                    </Combobox.Option>
                  );
                })}
              </div>
            </div>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}`}</CodeBlock>

        <h3 className="md-h3">Virtualized Menu</h3>

        <CodeBlock>{`import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Menu } from '@matixui/components/menu';

function VirtualizedMenu({ actions }: { actions: { id: string; label: string }[] }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: actions.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 36,
  });

  return (
    <Menu.Root>
      <Menu.Trigger>Actions</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner>
          <Menu.Popup>
            <div ref={parentRef} style={{ maxHeight: 320, overflow: 'auto' }}>
              <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
                {virtualizer.getVirtualItems().map((vItem) => {
                  const action = actions[vItem.index];
                  return (
                    <Menu.Item
                      key={action.id}
                      style={{
                        position: 'absolute',
                        top: 0,
                        transform: \`translateY(\${vItem.start}px)\`,
                        height: vItem.size,
                        width: '100%',
                      }}
                    >
                      {action.label}
                    </Menu.Item>
                  );
                })}
              </div>
            </div>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}`}</CodeBlock>

        <h3 className="md-h3">DataTable with TanStack Virtual</h3>
        <p className="md-p">
          DataTable is an integration point for TanStack Table. For large datasets, combine TanStack
          Table's row model with TanStack Virtual's row virtualizer:
        </p>

        <CodeBlock>{`import { useRef } from 'react';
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
}`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Profiling with React DevTools</h2>
        <p className="md-p">
          Use the React DevTools Profiler to identify which components re-render unnecessarily.
          matix/ui components are designed to minimize re-renders — if you see a matix component
          re-rendering without a prop change, check the items you're passing.
        </p>

        <h3 className="md-h3">Common causes of unnecessary re-renders</h3>

        <CodeBlock>{`// ✗ BAD — new object reference on every render triggers re-render
function Page() {
  return (
    <Select
      items={[{ id: '1', label: 'A' }, { id: '2', label: 'B' }]}
    //       ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    // New array created every render — Select sees a new prop and re-renders
    />
  );
}

// ✓ GOOD — stable reference
const ITEMS = [{ id: '1', label: 'A' }, { id: '2', label: 'B' }];

function Page() {
  return <Select items={ITEMS} />;
}

// ✓ GOOD — memoize when items are dynamic
function Page({ data }) {
  const items = useMemo(
    () => data.map((d) => ({ id: d.id, label: d.name })),
    [data],
  );
  return <Select items={items} />;
}`}</CodeBlock>

        <h3 className="md-h3">Using the Profiler</h3>
        <ol className="md-ol">
          <li className="md-li">
            Open Chrome DevTools → React DevTools (install extension if needed)
          </li>
          <li className="md-li">
            Click the <strong>Profiler</strong> tab
          </li>
          <li className="md-li">
            Click <strong>Record</strong>, interact with your UI, click <strong>Stop</strong>
          </li>
          <li className="md-li">
            Inspect the flame graph — look for components highlighted in yellow/orange (re-rendered)
          </li>
          <li className="md-li">
            Click any component to see <em>why</em> it re-rendered (props/state change)
          </li>
        </ol>

        <p className="md-p">
          The matix/ui component benchmarks run in CI via Vitest to catch render-time regressions
          automatically:
        </p>

        <CodeBlock>{`// button/button.bench.tsx
import { describe, bench } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Button } from './button';

describe('Button performance', () => {
  bench('SSR render single', () => {
    renderToString(<Button>Click</Button>);
  });

  bench('SSR render 1000 instances', () => {
    const items = Array.from({ length: 1000 }, (_, i) => (
      <Button key={i}>Button {i}</Button>
    ));
    renderToString(<div>{items}</div>);
  });
});`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Bundle Analysis</h2>
        <p className="md-p">
          To analyze the bundle size of your application and identify large dependencies, use one of
          these tools:
        </p>

        <h3 className="md-h3">Next.js Bundle Analyzer</h3>

        <CodeBlock>{`# Install
bun add -d @next/bundle-analyzer

# next.config.ts
import withBundleAnalyzer from '@next/bundle-analyzer';

const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

export default withAnalyzer({});

# Run analysis
ANALYZE=true bun run build
# Opens bundle visualizer in browser automatically`}</CodeBlock>

        <h3 className="md-h3">bundlephobia for individual packages</h3>
        <p className="md-p">
          Visit bundlephobia.com and enter any <code className="md-inline-code">@matixui/*</code>{' '}
          package name to see its minified + gzipped size and its install size tree.
        </p>

        <h3 className="md-h3">Manual size check with gzip</h3>

        <CodeBlock>{`# After building @matixui/components:
ls -lh packages/components/dist/button/index.js
# Then check gzipped size:
gzip -c packages/components/dist/button/index.js | wc -c
# Output is bytes — divide by 1024 for KB`}</CodeBlock>

        <Separator spacing="xl" />

        <h2 className="md-h2">Summary</h2>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Concern</Table.Header>
                <Table.Header>Recommendation</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>Large collections (&gt;100 items)</Table.Cell>
                <Table.Cell>
                  Use <code className="md-inline-code">@tanstack/react-virtual</code> with Select,
                  Combobox, Menu, DataTable
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Bundle size</Table.Cell>
                <Table.Cell>Import from component entry points, not the barrel</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>SSR performance</Table.Cell>
                <Table.Cell>
                  Use server components (Badge, Skeleton, Separator, etc.) where possible
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Re-render prevention</Table.Cell>
                <Table.Cell>
                  Stabilize object/array props with <code className="md-inline-code">useMemo</code>{' '}
                  or module-level constants
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>CI enforcement</Table.Cell>
                <Table.Cell>5 KB per-component budget blocks merge if exceeded</Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>Profiling</Table.Cell>
                <Table.Cell>React DevTools Profiler + Vitest benchmarks in CI</Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
      </div>
    </article>
  );
}
