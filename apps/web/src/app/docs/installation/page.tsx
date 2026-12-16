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
import { styles } from './page.styles';

export const metadata: Metadata = {
  title: 'Installation — matix/ui',
  description: 'How to install and set up matix/ui in your project.',
};

// Single source for the peer-dependency contract — rendered both in the
// Requirements table (JSX) and the agent-copy markdown so they can't drift.
const REQUIREMENTS: { name: string; version: string }[] = [
  { name: 'React', version: '>=18.2.0 <20.0.0' },
  { name: 'React DOM', version: '>=18.2.0 <20.0.0' },
  { name: '@stylexjs/stylex', version: '>=0.19.0 <0.20.0' },
  { name: '@base-ui/react', version: '>=1.9.0 <2.0.0' },
];

// The setup below mirrors skills/matix-migrate/references/01-setup-stylex.md.
// Change both in the same PR.
const installCmd = 'bun add @matixui/components @matixui/tokens @stylexjs/stylex @base-ui/react';
const importExample = `// app/layout.tsx
import '@matixui/components/globals.css';`;
const chartImportExample = `// Add this too when using @matixui/charts
import '@matixui/charts/globals.css';`;
const usageExample = `import { Button } from '@matixui/components/button';

export function MyComponent() {
  return (
    <Button variant="solid" size="md">
      Click me
    </Button>
  );
}`;
const compilerInstallCmd =
  'bun add -d @stylexjs/babel-plugin@~0.19 @stylexjs/postcss-plugin@~0.19 postcss autoprefixer';
const babelConfigExample = `// babel.config.js
// Turbopack also evaluates this file inside its PostCSS config bundle, where
// __dirname is "/ROOT/". Next runs from the app folder, so use the cwd.
const root = process.cwd();

module.exports = {
  presets: ['next/babel'],
  plugins: [
    [
      '@stylexjs/babel-plugin',
      {
        // dev: true turns on debug keys, which do not match the precompiled
        // matix keys, so sx overrides fail in next dev.
        dev: false,
        runtimeInjection: false,
        enableInlinedConditionalMerge: true,
        treeshakeCompensation: true,
        aliases: { '@/*': [\`\${root}/src/*\`] },
        unstable_moduleResolution: { type: 'commonJS', rootDir: root },
      },
    ],
  ],
};`;
const postcssConfigExample = `// postcss.config.mjs
import babelConfig from './babel.config.js';

const config = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: [
        'src/**/*.{js,jsx,ts,tsx}',
        'app/**/*.{js,jsx,ts,tsx}',
        'pages/**/*.{js,jsx,ts,tsx}',
        'components/**/*.{js,jsx,ts,tsx}',
      ],
      babelConfig: {
        babelrc: false,
        parserOpts: { plugins: ['typescript', 'jsx'] },
        plugins: babelConfig.plugins,
      },
      // The precompiled matix CSS is unlayered; keep the app rules unlayered too.
      useCSSLayers: false,
    },
    autoprefixer: {},
  },
};

export default config;`;
const copySourceExample = `npx matixui init
npx matixui add button dialog`;
const cliReadme = 'https://github.com/rauschermate/matix-ui/tree/master/packages/cli#readme';
const globalsCssExample = `/* app/globals.css */
@stylex;`;
const layoutExample = `// app/layout.tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { fontFamily, fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import '@matixui/components/globals.css';
import './globals.css';

const styles = stylex.create({
  body: {
    margin: 0,
    fontFamily: fontFamily.sans,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
    color: colors.fgBase,
    backgroundColor: colors.bgBase,
  },
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body {...stylex.props(styles.body)}>{children}</body>
    </html>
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
  'plus React 18+ and React DOM. `@matixui/tokens` holds the design tokens that app code',
  'imports.',
  '',
  '```bash',
  installCmd,
  '```',
  '',
  'If the project uses npm, pnpm, or yarn instead of bun, use the equivalent add command.',
  '',
  '## 2. Import the CSS',
  '',
  'The packages ship compiled JavaScript and precompiled CSS. Import the CSS once, in the',
  'root layout or entry file. It holds the token variables and every class the components',
  'use. Without it, the components render unstyled, with no error.',
  '',
  '```tsx',
  importExample,
  '```',
  '',
  'When using `@matixui/charts`, import its compiled stylesheet too:',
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
  '## 4. Set up StyleX for your own styles',
  '',
  'The components need no compiler. Your own styles do: `stylex.create`,',
  '`stylex.createTheme`, and the styles you pass to `sx`. For Next.js (webpack or',
  'Turbopack), install the compiler packages:',
  '',
  '```bash',
  compilerInstallCmd,
  '```',
  '',
  'Then add these files. Keep `dev: false`: `dev: true` turns on debug keys that do not',
  'match the precompiled matix keys. Both files pass `eslint-config-next`. Keep the Babel',
  'config as `babel.config.js`; the Next.js Babel loader rejects `.mjs` and `.cjs` names.',
  'Take the root from `process.cwd()`, not from `__dirname`: under Turbopack, `__dirname`',
  'is `/ROOT/` when the PostCSS config imports the Babel config, and `@/` imports of',
  'your own `.stylex.ts` files fail. Run `next` from the app folder.',
  '',
  '```js',
  babelConfigExample,
  '```',
  '',
  '```js',
  postcssConfigExample,
  '```',
  '',
  '```css',
  globalsCssExample,
  '```',
  '',
  'If `next.config.ts` sends CSS through the `@tailwindcss/turbopack` loader (the shadcn',
  'template does), that loader removes `@stylex;`. Put `@stylex;` in its own `stylex.css`',
  'file and add `condition: { all: [{ not: "foreign" }, { not: { path: /stylex\\.css$/ } }] }`',
  'to the Tailwind rule.',
  '',
  '## 5. Set the page font and colors',
  '',
  'Components inherit the font from the page. Without a body style, the page uses the',
  'browser serif font and an 8px margin. Style `<body>` with the tokens:',
  '',
  '```tsx',
  layoutExample,
  '```',
  '',
  '## Per-component imports',
  '',
  'Always prefer per-component imports for the best tree-shaking. The barrel export works',
  'but ships more code.',
  '',
  "- Recommended: `import { Button } from '@matixui/components/button'`",
  "- Barrel (larger bundle): `import { Button } from '@matixui/components'`",
  '',
  '## Copy the source instead',
  '',
  'To own and change the component code, copy the source into the project with the CLI,',
  'as with shadcn/ui. The CLI installs the npm packages, so skip steps 1 and 2.',
  '',
  '```bash',
  copySourceExample,
  '```',
  '',
  'The app compiles the copied source. Set up StyleX as in step 4, without the `aliases`',
  'option: the copied files import each other through relative paths. Then import the',
  'components from the project, for example `./components/ui/button`.',
  'If you copy a chart and the project has no `@types/node`, add it as a dev dependency.',
  'The charts read `process.env.NODE_ENV`.',
  `For the commands and the light and dark setup, read the CLI README: ${cliReadme}`,
  '',
  '## Requirements',
  '',
  ...REQUIREMENTS.map((r) => `- ${r.name} ${r.version}`),
  '',
  '## Notes for the agent',
  '',
  '- matix/ui is StyleX-based with zero runtime CSS. Do not add another CSS-in-JS runtime.',
  '- Components are headless (built on Base UI primitives) with StyleX styling on top.',
  '- Import `@matixui/components/globals.css` exactly once in the app entry point.',
  '- Also import `@matixui/charts/globals.css` when the application uses charts.',
  '- Prefer per-component imports (e.g. `@matixui/components/button`) over the barrel export.',
  '- In `sx` styles, write padding and margin as longhands (`paddingBlock`, `paddingInline`).',
  '  matix sets longhands, and a `padding` shorthand loses to them.',
  '- Import tokens from exact paths (`@matixui/tokens/colors.stylex`), not from the barrel.',
  '',
].join('\n');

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
