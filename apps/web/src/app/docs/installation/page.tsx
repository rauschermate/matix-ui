import type { Metadata } from 'next';
import { CopyButton } from '@/components/copy-button';
import { Code } from '@matix/components/code';
import { Table } from '@matix/components/table';
// Imported straight from the .styles.ts file: StyleX only compiles those, and
// re-exporting the object through copy-button.tsx breaks its static analysis.
import { styles as copyButtonStyles } from '@/components/copy-button.styles';
import { CopyPageButton } from '@/components/copy-page-button';
import { CodeBlock } from '@/components/code-block';

export const metadata: Metadata = {
  title: 'Installation — matix/ui',
  description: 'How to install and set up matix/ui in your project.',
};

// Single source for the peer-dependency contract — rendered both in the
// Requirements table (JSX) and the agent-copy markdown so they can't drift.
const REQUIREMENTS: { name: string; version: string }[] = [
  { name: 'React', version: '>=18.2.0 <20.0.0' },
  { name: 'React DOM', version: '>=18.2.0 <20.0.0' },
  { name: '@stylexjs/stylex', version: '>=0.18.0 <0.19.0' },
  { name: '@base-ui/react', version: '>=1.0.0 <2.0.0' },
];

const installCmd = 'bun add @matix/components @stylexjs/stylex @base-ui/react';
const importExample = `// app/layout.tsx
import '@matix/components/globals.css';`;
const chartImportExample = `// Add this too when using @matix/charts
import '@matix/charts/globals.css';`;
const usageExample = `import { Button } from '@matix/components/button';

export function MyComponent() {
  return (
    <Button variant="solid" size="md">
      Click me
    </Button>
  );
}`;

// Agent-oriented copy of this page: the install steps plus explicit guidance so
// the whole thing can be pasted into Claude Code / Cursor / etc. and acted on.
// Reuses the constants above so the copy stays in sync with what's rendered.
const pageMarkdown = [
  '# matix/ui — Installation',
  '',
  'You are an AI coding agent helping a developer add the matix/ui React component',
  'library to their project. Follow these steps.',
  '',
  '## 1. Install dependencies',
  '',
  'matix/ui has peer dependencies on `@stylexjs/stylex` and `@base-ui/react`,',
  'plus React 18+ and React DOM.',
  '',
  '```bash',
  installCmd,
  '```',
  '',
  'If the project uses npm, pnpm, or yarn instead of bun, use the equivalent add command.',
  '',
  '## 2. Import the CSS',
  '',
  'Import the compiled CSS once, in your root layout or entry file. It contains all the',
  'atomic CSS classes the components need — without it, components render unstyled.',
  '',
  '```tsx',
  importExample,
  '```',
  '',
  'When using `@matix/charts`, import its compiled stylesheet too:',
  '',
  '```tsx',
  chartImportExample,
  '```',
  '',
  '## 3. Use components',
  '',
  'Import components from their individual entry points for optimal tree-shaking.',
  '',
  '```tsx',
  usageExample,
  '```',
  '',
  '## Per-component imports',
  '',
  'Always prefer per-component imports for the best tree-shaking. The barrel export works',
  'but ships more code.',
  '',
  "- Recommended: `import { Button } from '@matix/components/button'`",
  "- Barrel (larger bundle): `import { Button } from '@matix/components'`",
  '',
  '## Requirements',
  '',
  ...REQUIREMENTS.map((r) => `- ${r.name} ${r.version}`),
  '',
  '## Notes for the agent',
  '',
  '- matix/ui is StyleX-based with zero runtime CSS. Do not add another CSS-in-JS runtime.',
  '- Components are headless (built on Base UI primitives) with StyleX styling on top.',
  '- Import `@matix/components/globals.css` exactly once in the app entry point.',
  '- Also import `@matix/charts/globals.css` when the application uses charts.',
  '- Prefer per-component imports (e.g. `@matix/components/button`) over the barrel export.',
  '',
].join('\n');

export default function InstallationPage() {
  return (
    <article>
      <header className="docs-header">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
          }}
        >
          <div>
            <h1 className="docs-title">Installation</h1>
            <p className="docs-description">Get started with matix/ui in your React project.</p>
          </div>
          <CopyPageButton text={pageMarkdown} />
        </div>
      </header>

      <section className="docs-section" style={{ marginTop: 0 }}>
        <h2 className="docs-section-title">1. Install dependencies</h2>
        <div className="docs-import">
          <code>{installCmd}</code>
          <CopyButton text={installCmd} sx={copyButtonStyles.centered} />
        </div>
        <p className="docs-section-description md-content">
          matix/ui has peer dependencies on <code className="md-inline-code">@stylexjs/stylex</code>{' '}
          and <code className="md-inline-code">@base-ui/react</code>. You also need React 18+ and
          React DOM.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">2. Import CSS</h2>
        <p className="docs-section-description">
          Import the compiled CSS in your root layout or entry file. This contains all the atomic
          CSS classes the components need.
        </p>
        <div style={{ position: 'relative' }}>
          <CodeBlock>{importExample}</CodeBlock>
          <CopyButton text={importExample} />
        </div>
        <p className="docs-section-description md-content">
          When using <code className="md-inline-code">@matix/charts</code>, import its compiled
          stylesheet too.
        </p>
        <div style={{ position: 'relative' }}>
          <CodeBlock>{chartImportExample}</CodeBlock>
          <CopyButton text={chartImportExample} />
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">3. Use components</h2>
        <p className="docs-section-description">
          Import components from their individual entry points for optimal tree-shaking.
        </p>
        <div style={{ position: 'relative' }}>
          <CodeBlock>{usageExample}</CodeBlock>
          <CopyButton text={usageExample} />
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Per-component imports</h2>
        <p className="docs-section-description">
          Always use per-component imports for the best tree-shaking. The barrel export is available
          for convenience but ships more code.
        </p>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Recommended</Table.Header>
                <Table.Header>Barrel (larger bundle)</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              <Table.Row>
                <Table.Cell>
                  <Code>{`import { Button } from '@matix/components/button'`}</Code>
                </Table.Cell>
                <Table.Cell>
                  <Code>{`import { Button } from '@matix/components'`}</Code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <Code>{`import { Dialog } from '@matix/components/dialog'`}</Code>
                </Table.Cell>
                <Table.Cell>
                  <Code>{`import { Dialog } from '@matix/components'`}</Code>
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Requirements</h2>
        <div className="md-table-wrap">
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Dependency</Table.Header>
                <Table.Header>Version</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {REQUIREMENTS.map((r) => (
                <Table.Row key={r.name}>
                  <Table.Cell>{r.name}</Table.Cell>
                  <Table.Cell>
                    <Code>{r.version}</Code>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
      </section>
    </article>
  );
}
