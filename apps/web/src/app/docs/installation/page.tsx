import type { Metadata } from 'next';
import { CopyButton } from '@/components/copy-button';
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

export default function InstallationPage() {
  return (
    <article>
      <header className="docs-header">
        <h1 className="docs-title">Installation</h1>
        <p className="docs-description">Get started with matix/ui in your React project.</p>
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
                  <code>&gt;=0.10.0</code>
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
