import type { Metadata } from 'next';
import { CopyButton } from '@/components/copy-button';
import { CopyPageButton } from '@/components/copy-page-button';
import { CodeBlock } from '@/components/code-block';

export const metadata: Metadata = {
  title: 'Installation — matix/ui',
  description: 'How to install and set up matix/ui in your project.',
};

const installCmd = 'bun add @matix/components @stylexjs/stylex @base-ui-components/react';
const importExample = `// app/layout.tsx
import '@matix/components/globals.css';`;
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
  'matix/ui has peer dependencies on `@stylexjs/stylex` and `@base-ui-components/react`,',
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
  '- React >=18',
  '- React DOM >=18',
  '- @stylexjs/stylex >=0.18.0',
  '- @base-ui-components/react >=1.0.0',
  '',
  '## Notes for the agent',
  '',
  '- matix/ui is StyleX-based with zero runtime CSS. Do not add another CSS-in-JS runtime.',
  '- Components are headless (built on Base UI primitives) with StyleX styling on top.',
  '- Import `@matix/components/globals.css` exactly once in the app entry point.',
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
          <CopyButton text={installCmd} />
        </div>
        <p className="docs-section-description">
          matix/ui has peer dependencies on{' '}
          <code
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              background: 'var(--bg-muted)',
              padding: '2px 4px',
              borderRadius: 3,
            }}
          >
            @stylexjs/stylex
          </code>{' '}
          and{' '}
          <code
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              background: 'var(--bg-muted)',
              padding: '2px 4px',
              borderRadius: 3,
            }}
          >
            @base-ui-components/react
          </code>
          . You also need React 18+ and React DOM.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">2. Import CSS</h2>
        <p className="docs-section-description">
          Import the compiled CSS in your root layout or entry file. This contains all the atomic
          CSS classes the components need.
        </p>
        <div style={{ position: 'relative' }}>
          <CodeBlock
            style={{
              background: 'var(--bg-muted)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '16px 20px',
              fontSize: 13,
              fontFamily: 'var(--font-mono)',
              lineHeight: 1.6,
              overflow: 'auto',
              marginBottom: 24,
            }}
            className=""
          >
            {importExample}
          </CodeBlock>
          <CopyButton text={importExample} />
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">3. Use components</h2>
        <p className="docs-section-description">
          Import components from their individual entry points for optimal tree-shaking.
        </p>
        <div style={{ position: 'relative' }}>
          <CodeBlock
            style={{
              background: 'var(--bg-muted)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '16px 20px',
              fontSize: 13,
              fontFamily: 'var(--font-mono)',
              lineHeight: 1.6,
              overflow: 'auto',
              marginBottom: 24,
            }}
            className=""
          >
            {usageExample}
          </CodeBlock>
          <CopyButton text={usageExample} />
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Per-component imports</h2>
        <p className="docs-section-description">
          Always use per-component imports for the best tree-shaking. The barrel export is available
          for convenience but ships more code.
        </p>
        <div className="api-table-wrap">
          <table className="api-table">
            <thead>
              <tr>
                <th>Recommended</th>
                <th>Barrel (larger bundle)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>{`import { Button } from '@matix/components/button'`}</code>
                </td>
                <td>
                  <code>{`import { Button } from '@matix/components'`}</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>{`import { Dialog } from '@matix/components/dialog'`}</code>
                </td>
                <td>
                  <code>{`import { Dialog } from '@matix/components'`}</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Requirements</h2>
        <div className="api-table-wrap">
          <table className="api-table">
            <thead>
              <tr>
                <th>Dependency</th>
                <th>Version</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>React</td>
                <td>
                  <code>&gt;=18</code>
                </td>
              </tr>
              <tr>
                <td>React DOM</td>
                <td>
                  <code>&gt;=18</code>
                </td>
              </tr>
              <tr>
                <td>@stylexjs/stylex</td>
                <td>
                  <code>&gt;=0.18.0</code>
                </td>
              </tr>
              <tr>
                <td>@base-ui-components/react</td>
                <td>
                  <code>&gt;=1.0.0</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
