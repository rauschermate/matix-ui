// Single source for the peer-dependency contract — rendered both in the
// Requirements table (JSX) and the agent-copy markdown so they can't drift.
export const REQUIREMENTS: { name: string; version: string }[] = [
  { name: 'React', version: '>=18.2.0 <20.0.0' },
  { name: 'React DOM', version: '>=18.2.0 <20.0.0' },
  { name: '@stylexjs/stylex', version: '>=0.19.0 <0.20.0' },
  { name: '@base-ui/react', version: '>=1.9.0 <2.0.0' },
];

// The setup below mirrors skills/matix-migrate/references/01-setup-stylex.md.
// Change both in the same PR.
export const installCmd =
  'bun add @matixui/components @matixui/tokens @stylexjs/stylex @base-ui/react';
export const importExample = `// app/layout.tsx
import '@matixui/components/globals.css';`;
export const chartImportExample = `// bun add @matixui/charts
import '@matixui/charts/globals.css';`;
export const usageExample = `import { Button } from '@matixui/components/button';

export function MyComponent() {
  return (
    <Button variant="solid" size="md">
      Click me
    </Button>
  );
}`;
export const compilerInstallCmd =
  'bun add -d @stylexjs/babel-plugin@~0.19 @stylexjs/postcss-plugin@~0.19 postcss autoprefixer';
export const babelConfigExample = `// babel.config.js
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
        aliases: { '@/*': [\`\${root}/src/*\`, \`\${root}/*\`] },
        unstable_moduleResolution: { type: 'commonJS', rootDir: root },
      },
    ],
  ],
};`;
export const postcssConfigExample = `// postcss.config.mjs
import babelConfig from './babel.config.js';

const config = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: [
        'src/**/*.{js,jsx,ts,tsx}',
        'app/**/*.{js,jsx,ts,tsx}',
        'pages/**/*.{js,jsx,ts,tsx}',
        'components/**/*.{js,jsx,ts,tsx}',
        'lib/**/*.{js,jsx,ts,tsx}',
        'theme/**/*.{js,jsx,ts,tsx}',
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
export const copySourceExample = `npx matixui init
npx matixui add button dialog`;
export const cliReadme = 'https://github.com/rauschermate/matix-ui/tree/master/packages/cli#readme';
export const globalsCssExample = `/* app/globals.css */
@stylex;`;
export const layoutExample = `// app/layout.tsx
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
export const pageMarkdown = [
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
  'For charts, install `@matixui/charts` and import its stylesheet too:',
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
