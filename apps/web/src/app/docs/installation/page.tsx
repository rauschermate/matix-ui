import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import * as stylex from '@stylexjs/stylex';
import { CopyButton } from '@/components/copy-button';
import { Code } from '@matixui/components/code';
import { Table } from '@matixui/components/table';
// Imported straight from the .styles.ts file: StyleX only compiles those, and
// re-exporting the object through copy-button.tsx breaks its static analysis.
import { styles as copyButtonStyles } from '@/components/copy-button.styles';
import { CopyPageButton } from '@/components/copy-page-button';
import { CodeBlock } from '@/components/code-block';
import { QUICKSTART_PROMPT } from '@/lib/quickstart';
import {
  REQUIREMENTS,
  installCmd,
  importExample,
  chartImportExample,
  usageExample,
  compilerInstallCmd,
  babelConfigExample,
  postcssConfigExample,
  copySourceExample,
  cliReadme,
  globalsCssExample,
  layoutExample,
  pageMarkdown,
} from './page.content';
import { styles } from './page.styles';

export const metadata: Metadata = {
  title: 'Installation — matix/ui',
  description: 'How to install and set up matix/ui in your project.',
};

function Snippet({ code, lang }: { code: string; lang?: string }) {
  return (
    <div {...stylex.props(styles.snippet)}>
      <CodeBlock lang={lang}>{code}</CodeBlock>
      <CopyButton text={code} />
    </div>
  );
}

function Command({ cmd }: { cmd: string }) {
  return (
    <div className="docs-import">
      <code>{cmd}</code>
      <CopyButton text={cmd} sx={copyButtonStyles.centered} />
    </div>
  );
}

function InlineCode({ children }: { children: ReactNode }) {
  return <code className="md-inline-code">{children}</code>;
}

export default function InstallationPage() {
  return (
    <article>
      <header className="docs-header">
        <div {...stylex.props(styles.headerRow)}>
          <div>
            <h1 className="docs-title">Installation</h1>
            <p className="docs-description">Get started with matix/ui in your React project.</p>
          </div>
          <CopyPageButton text={pageMarkdown} />
        </div>
      </header>

      <section className={`docs-section ${stylex.props(styles.firstSection).className ?? ''}`}>
        <h2 className="docs-section-title">Quickstart with your coding agent</h2>
        <p className="docs-section-description">
          Paste this prompt into Claude Code, Cursor, Codex, or another coding agent. The agent
          creates the app if the folder is empty, installs matix and its agent skills, configures
          StyleX, and checks the result. To set up by hand, follow the steps below.
        </p>
        <div {...stylex.props(styles.snippet)}>
          <Code.Block size="sm" sx={styles.prompt}>
            {QUICKSTART_PROMPT}
          </Code.Block>
          <CopyButton text={QUICKSTART_PROMPT} />
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">1. Install dependencies</h2>
        <Command cmd={installCmd} />
        <p className="docs-section-description md-content">
          matix/ui has peer dependencies on <InlineCode>@stylexjs/stylex</InlineCode> and{' '}
          <InlineCode>@base-ui/react</InlineCode>. You also need React 18+ and React DOM.{' '}
          <InlineCode>@matixui/tokens</InlineCode> holds the design tokens that your own styles
          import.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">2. Import CSS</h2>
        <p className="docs-section-description">
          The packages ship compiled JavaScript and precompiled CSS. Import the CSS once, in your
          root layout or entry file. It holds the token variables and every class the components
          use. Without it, the components render unstyled, with no error.
        </p>
        <Snippet code={importExample} />
        <p className="docs-section-description md-content">
          When using <InlineCode>@matixui/charts</InlineCode>, import its compiled stylesheet too.
        </p>
        <Snippet code={chartImportExample} />
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">3. Use components</h2>
        <p className="docs-section-description">
          Import components from their individual entry points for optimal tree-shaking.
        </p>
        <Snippet code={usageExample} />
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">4. Set up StyleX for your own styles</h2>
        <p className="docs-section-description md-content">
          The components need no compiler. Your own styles do:{' '}
          <InlineCode>stylex.create</InlineCode>, <InlineCode>stylex.createTheme</InlineCode>, and
          the styles you pass to <InlineCode>sx</InlineCode>. For Next.js (webpack or Turbopack),
          install the compiler packages:
        </p>
        <Command cmd={compilerInstallCmd} />
        <p className="docs-section-description md-content">
          Then add these files. Keep <InlineCode>dev: false</InlineCode>:{' '}
          <InlineCode>dev: true</InlineCode> turns on debug keys that do not match the precompiled
          matix keys, so <InlineCode>sx</InlineCode> overrides fail in{' '}
          <InlineCode>next dev</InlineCode>. Both config files pass{' '}
          <InlineCode>eslint-config-next</InlineCode>. Keep the Babel config as{' '}
          <InlineCode>babel.config.js</InlineCode>: the Next.js Babel loader rejects{' '}
          <InlineCode>.mjs</InlineCode> and <InlineCode>.cjs</InlineCode> names. Take the root from{' '}
          <InlineCode>process.cwd()</InlineCode>, not from <InlineCode>__dirname</InlineCode>: under
          Turbopack, <InlineCode>__dirname</InlineCode> is <InlineCode>/ROOT/</InlineCode> when the
          PostCSS config imports the Babel config, and <InlineCode>@/</InlineCode> imports of your
          own <InlineCode>.stylex.ts</InlineCode> files fail. Run <InlineCode>next</InlineCode> from
          the app folder.
        </p>
        <Snippet code={babelConfigExample} lang="js" />
        <Snippet code={postcssConfigExample} lang="js" />
        <Snippet code={globalsCssExample} lang="css" />
        <p className="docs-section-description md-content">
          If <InlineCode>next.config.ts</InlineCode> sends CSS through the{' '}
          <InlineCode>@tailwindcss/turbopack</InlineCode> loader (the shadcn template does), that
          loader removes <InlineCode>@stylex;</InlineCode>. Put <InlineCode>@stylex;</InlineCode> in
          its own <InlineCode>stylex.css</InlineCode> file, and add{' '}
          <InlineCode>
            {'condition: { all: [{ not: "foreign" }, { not: { path: /stylex\\.css$/ } }] }'}
          </InlineCode>{' '}
          to the Tailwind rule.
        </p>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">5. Set the page font and colors</h2>
        <p className="docs-section-description">
          Components inherit the font from the page. Without a body style, the page uses the browser
          serif font and an 8px margin. Style the body with the tokens, so the page follows the
          theme and dark mode.
        </p>
        <Snippet code={layoutExample} />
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
                  <Code>{`import { Button } from '@matixui/components/button'`}</Code>
                </Table.Cell>
                <Table.Cell>
                  <Code>{`import { Button } from '@matixui/components'`}</Code>
                </Table.Cell>
              </Table.Row>
              <Table.Row>
                <Table.Cell>
                  <Code>{`import { Dialog } from '@matixui/components/dialog'`}</Code>
                </Table.Cell>
                <Table.Cell>
                  <Code>{`import { Dialog } from '@matixui/components'`}</Code>
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
      </section>

      <section className="docs-section">
        <h2 className="docs-section-title">Copy the source instead</h2>
        <p className="docs-section-description">
          To own and change the component code, copy the source into your project with the CLI, as
          with shadcn/ui. The CLI installs the npm packages, so skip steps 1 and 2.
        </p>
        <Snippet code={copySourceExample} lang="bash" />
        <p className="docs-section-description md-content">
          Your app compiles the copied source. Set up StyleX as in step 4, without the{' '}
          <InlineCode>aliases</InlineCode> option: the copied files import each other through
          relative paths. Then import the components from your project, for example{' '}
          <InlineCode>./components/ui/button</InlineCode>. If you copy a chart and your project has
          no <InlineCode>@types/node</InlineCode>, add it as a dev dependency. The charts read{' '}
          <InlineCode>process.env.NODE_ENV</InlineCode>. For the commands and the light and dark
          setup, read the{' '}
          <a href={cliReadme} target="_blank" rel="noreferrer">
            CLI README
          </a>
          .
        </p>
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
