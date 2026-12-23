# Phase 2: install matix and configure StyleX

The matix packages ship compiled JavaScript and precompiled CSS. Each package has a
`dist/globals.css` file with its atomic classes and the token variables. The setup has
two parts:

1. **The matix CSS imports make the components work.** You do not need a compiler for
   them.
2. **The StyleX compiler is for the app's own styles:** `stylex.create`,
   `stylex.createTheme`, `stylex.defineVars`, and the styles that you pass to `sx`. A
   migration writes such styles in every phase (the theme, the layout, the `sx`
   overrides), so set up both parts.

## 1. Install packages

Use the package manager the repo already uses (lockfile tells you). Examples use `bun`;
swap for `npm install`, `pnpm add`, or `yarn add`.

```bash
bun add @matixui/components @matixui/tokens @matixui/core @stylexjs/stylex @base-ui/react
# optional
bun add @matixui/charts            # only if the app has charts
bun add @tanstack/react-table            # only for DataTable (v9)
```

`@matixui/components` already depends on `@matixui/tokens` and `@matixui/core`. Add them
directly anyway: app code imports the tokens (`@matixui/tokens/colors.stylex`), and strict
package managers (pnpm) do not let an app import a package that it does not declare.

Compiler packages depend on the bundler:

| Bundler                                  | Dev dependencies                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Next.js (webpack or Turbopack)           | `@stylexjs/babel-plugin @stylexjs/postcss-plugin postcss autoprefixer`                             |
| Vite, Remix / React Router v7, Astro     | `@stylexjs/unplugin`                                                                               |
| Webpack, Rspack, Rollup, esbuild (plain) | `@stylexjs/unplugin` (or `@stylexjs/babel-plugin` + `@stylexjs/postcss-plugin`)                    |
| Vitest                                   | `@babel/core @babel/preset-typescript @stylexjs/babel-plugin`                                      |
| Jest                                     | `babel-jest @babel/preset-env @babel/preset-react @babel/preset-typescript @stylexjs/babel-plugin` |

Install the compiler packages at the same version as the `@stylexjs/stylex` that you
installed (0.19.x today). Mixed minors produce class names the stylesheet does not
define.

### Copy the source instead

If the user wants to own and change the component code, use the matix CLI instead of
the packages above. It copies the source into the app, as shadcn/ui does, and installs
the npm packages:

```bash
bunx matixui init
bunx matixui add button dialog line-chart
```

Then change the rest of this phase:

- Skip § 2. The copied source has no precompiled CSS. The app compiler builds it.
- In § 3, keep `unstable_moduleResolution` as `commonJS`, and make the PostCSS `include`
  cover the copied directories. You need no `aliases` for the copied files.
- Import the components from the copied directories, for example
  `./components/ui/button`, not from `@matixui/components`.
- If the app copies a chart and has no `@types/node`, run `bun add -d @types/node`. The
  charts read `process.env.NODE_ENV`, so `tsc` fails without the Node types. If the app
  `tsconfig` has a `types` list (Vite apps often list only `vite/client`), add `node`
  to it. Next.js apps need no change.

The CLI README (`packages/cli/README.md` in the matix repo) has the commands and the
light and dark setup.

## 2. Import the matix CSS

Import the precompiled CSS once, in the root layout or the app entry, before the app's
own stylesheets:

```tsx
// app/layout.tsx (Next.js) or src/main.tsx (Vite)
import '@matixui/components/globals.css';
import '@matixui/charts/globals.css'; // only with @matixui/charts
import './globals.css'; // the app's own CSS, which holds `@stylex;` (§ 3)
```

If you forget these imports, the components render unstyled, and you get no error. If
app code uses `animationStyles` or `overlayAnimations` from `@matixui/core`, also import
`@matixui/core/globals.css`.

## 3. Configure the compiler

### The `dev` option

Set the StyleX compiler option `dev` to `false` in every bundler config, also for
`next dev` and `vite dev`. `dev: true` turns on debug keys (`height-kZKoxP`), which do not
match the precompiled matix keys (`kZKoxP`). Then `stylex.props` cannot merge an `sx`
style with the matix style for the same property. Both classes apply, and the matix
class can win, so an `sx` override works in the production build but not in development.
This is the only place that explains the option; the configs below refer to it.

### Next.js (App Router or Pages Router)

Next.js picks up `babel.config.js` and `postcss.config.mjs` automatically. Adding a Babel
config switches app compilation from SWC to Babel; Next prints a warning about it. That
is expected. Works with webpack and with Turbopack on Next.js 16.0.3 and later.

The two files pass `eslint-config-next` as they are. They do not use `require()`, which
the rule `@typescript-eslint/no-require-imports` forbids. The Babel config must stay a
CommonJS `babel.config.js`: the Next.js Babel loader rejects `.mjs` and `.cjs` Babel
configs. The PostCSS config is ESM and imports the Babel config.

`babel.config.js`

```js
// Turbopack also evaluates this file inside its PostCSS config bundle, where
// __dirname is "/ROOT/". Next runs from the app folder, so use the cwd.
const root = process.cwd();

module.exports = {
  presets: ['next/babel'],
  plugins: [
    [
      '@stylexjs/babel-plugin',
      {
        dev: false, // see § The `dev` option
        runtimeInjection: false,
        enableInlinedConditionalMerge: true,
        treeshakeCompensation: true,
        aliases: { '@/*': [`${root}/src/*`, `${root}/*`] },
        unstable_moduleResolution: { type: 'commonJS', rootDir: root },
      },
    ],
  ],
};
```

Do not use `__dirname` or `import.meta.dirname` for `root`. The PostCSS config imports
this file, and Turbopack runs that import inside a bundle. There `__dirname` is `/ROOT/`,
so the `@/` alias points to a folder that does not exist. `next dev` and `next build`
then fail on the first `@/` import of the app's own `.stylex.ts` file
(`07-troubleshooting.md`). Run `next` from the app folder. The package scripts do that,
also in a monorepo. The PostCSS plugin resolves its `include` globs from the cwd too.

`postcss.config.mjs` (replace the `postcss.config.js` or `postcss.config.mjs` that the
app has; keep its other plugins in the `plugins` object)

```js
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
      // Always false: the matix CSS is unlayered, so layered app rules would lose
      // every conflict with it (see 03-coexistence.md).
      useCSSLayers: false,
    },
    autoprefixer: {},
  },
};

export default config;
```

The `aliases` cover both `@/*` → `./src/*` and `@/*` → `./*`. If `tsconfig.json` has other
`paths`, add them. The `include` must cover every root folder that holds StyleX code. If a
folder is missing, its styles get class names but no CSS, and you get no error.

Do not add `@matixui/*` to `transpilePackages` or `node_modules/@matixui/**` to the
`include`. The packages ship compiled JavaScript and CSS, so the compiler finds nothing
to extract there.

`app/globals.css` (imported in `app/layout.tsx` after the matix CSS):

```css
@stylex;
```

The PostCSS plugin replaces `@stylex;` with the CSS of the app's own StyleX styles. Put
it after any reset or old-system stylesheet import so the app rules come later in the
cascade.

**Tailwind v4 with Turbopack (shadcn Next.js 16 template).** If `next.config.ts` has
`turbopack.rules['*.css']` with the `@tailwindcss/turbopack` loader, that loader runs
before PostCSS and removes `@stylex;` from a file that also has `@import "tailwindcss"`.
The app's StyleX classes then get names but no CSS, and you get no error. Put `@stylex;`
in its own file and keep the Tailwind loader off it. See `03-coexistence.md` § 1b.

If the repo already has a Babel config (Emotion, styled-components plugins), add the
StyleX plugin to the existing `plugins` array and keep the others until Phase 7. If that
config is a `.babelrc` or a `babel.config.json`, keep its format and write absolute
paths for `aliases` and `rootDir`. If an existing `babel.config.js` uses `__dirname`
for these paths, change it to `process.cwd()` as above.

**Alternative that keeps SWC:** the matix docs site uses a small webpack rule that runs
`babel-loader` with the StyleX plugin only on `*.stylex.ts` / `*.styles.ts` files and on
`node_modules/@matixui`, `enforce: 'pre'`, plus the same PostCSS plugin. Copy it from
`apps/web/stylex-webpack-plugin.cjs` and `apps/web/postcss.config.cjs` in the matix repo
when build time with Babel is a problem. It does not work with Turbopack.

### Vite (also Remix / React Router v7 framework mode, Astro with React)

`vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// The named export type-checks under `module: nodenext`; the default export does not.
import { unplugin as stylex } from '@stylexjs/unplugin';

export default defineConfig({
  plugins: [
    stylex.vite({
      dev: false, // see § The `dev` option
      runtimeInjection: false,
      useCSSLayers: false, // see 03-coexistence.md
      unstable_moduleResolution: { type: 'commonJS', rootDir: import.meta.dirname },
    }),
    react(),
  ],
  ssr: {
    // SSR frameworks: compile matix instead of externalizing it.
    noExternal: ['@matixui/components', '@matixui/core', '@matixui/tokens', '@matixui/charts'],
  },
});
```

Import the matix CSS (§ 2) and one CSS entry from the root component. Vite appends the
generated StyleX CSS to its CSS assets. Keep the app's `index.css` file and its import; the
unplugin needs no `@stylex;` directive.

Do not add `@matixui/*` to `optimizeDeps.exclude`. The packages ship compiled JavaScript,
and an excluded package skips the pre-bundling of its CommonJS dependencies
(`use-sync-external-store`). `vite build` still passes, but `vite dev` renders a blank
page with a `SyntaxError` in the browser console.

In a CommonJS config file, write `__dirname` instead of `import.meta.dirname`.

Astro: add the same `stylex.vite(...)` under `vite.plugins` in `astro.config.mjs`.

### Webpack, Rspack, Rollup, esbuild without a framework

`@stylexjs/unplugin` exposes `stylex.webpack(...)`, `stylex.rspack(...)`,
`stylex.rollup(...)`, `stylex.esbuild(...)` with the same options as above. Ensure the
loader chain does not exclude `node_modules/@matixui`. Create React App (`react-scripts`)
cannot add plugins without `craco` or `react-app-rewired`; propose a move to Vite when
the app is on CRA, and ask before doing it.

### Storybook

Vite builder: add `stylex.vite(...)` to `viteFinal`. Webpack builder: reuse the Babel and
PostCSS config from the Next.js section.

## 4. Base page styles

matix components inherit the font from the page, and the browser default is a serif
font with an 8px `body` margin. Set the font, the text color, and the background on
`<body>` with the tokens. If the app already sets them in its CSS (an old system or a
reset), keep that CSS until Phase 7, and then move it here.

```tsx
// app/layout.tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { fontFamily, fontSize, lineHeight } from '@matixui/tokens/typography.stylex';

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

// <body {...stylex.props(styles.body)}>{children}</body>
```

Vite has no layout component. In `src/main.tsx`, add the class to `<body>` before you
render: `document.body.classList.add(...(stylex.props(styles.body).className ?? '').split(' '))`.

The token values follow the theme and dark mode, so the page changes with the
components.

## 5. Test runners

### Vitest

Add a `pre` transform that runs the StyleX Babel plugin over app files and `@matixui/*`.
This mirrors the plugin the matix repo uses for its own tests:

```ts
// vitest.stylex-plugin.ts
import { transformAsync } from '@babel/core';
import type { Plugin } from 'vite';

const NEEDS_COMPILE_RE = /stylex\.(create|defineVars|defineConsts|keyframes|createTheme)\s*\(/;

export function stylexPlugin(): Plugin {
  return {
    name: 'stylex-compile',
    enforce: 'pre',
    async transform(code, id) {
      const file = id.split('?')[0];
      if (!/\.[jt]sx?$/.test(file)) return null;
      if (!NEEDS_COMPILE_RE.test(code)) return null;
      const result = await transformAsync(code, {
        filename: file,
        babelrc: false,
        configFile: false,
        presets: [
          ['@babel/preset-typescript', { isTSX: file.endsWith('.tsx'), allExtensions: true }],
        ],
        plugins: [
          [
            '@stylexjs/babel-plugin',
            {
              dev: true,
              runtimeInjection: false,
              treeshakeCompensation: true,
              unstable_moduleResolution: { type: 'commonJS', rootDir: process.cwd() },
            },
          ],
        ],
        sourceMaps: true,
      });
      return result?.code ? { code: result.code, map: result.map } : null;
    },
  };
}
```

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import { stylexPlugin } from './vitest.stylex-plugin';

export default defineConfig({
  plugins: [stylexPlugin()],
  test: {
    environment: 'jsdom',
    server: { deps: { inline: [/@matixui\//] } },
  },
});
```

Tests query by role, label, and text. They do not need the CSS.

### Jest

Add the StyleX plugin to the Babel config Jest uses, and stop Jest from ignoring
`@matixui` in `transformIgnorePatterns`:

```js
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  transformIgnorePatterns: ['/node_modules/(?!@matixui/)'],
};
```

```js
// babel.config.js (Jest picks it up; keep it compatible with the app build)
module.exports = {
  presets: [
    '@babel/preset-env',
    ['@babel/preset-react', { runtime: 'automatic' }],
    '@babel/preset-typescript',
  ],
  plugins: [
    [
      '@stylexjs/babel-plugin',
      {
        dev: true,
        test: true,
        runtimeInjection: false,
        unstable_moduleResolution: { type: 'commonJS', rootDir: __dirname },
      },
    ],
  ],
};
```

## 6. TypeScript and lint

- No extra TypeScript config. Type declarations resolve from the packages.
- Optional: `@stylexjs/eslint-plugin` validates style objects at lint time.
- During a migration, add `.matix-migrate/` to `.gitignore`.

## 7. Smoke test

1. Add a scratch route (`/matix-smoke`) or a story that renders matix components and
   one app style:

```tsx
import * as stylex from '@stylexjs/stylex';
import { Button } from '@matixui/components/button';
import { Input } from '@matixui/components/input';
import { Card } from '@matixui/components/card';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

const styles = stylex.create({
  probe: {
    display: 'flex',
    gap: spacing['2'],
    paddingBlock: spacing['4'],
    borderStyle: 'dashed',
    borderWidth: '1px',
    borderColor: colors.border,
  },
});

export default function Smoke() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>matix smoke</Card.Title>
      </Card.Header>
      <Card.Body>
        <Input placeholder="Type here" />
        <div {...stylex.props(styles.probe)}>
          <Button>Solid</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
        </div>
      </Card.Body>
    </Card>
  );
}
```

2. Run the dev server. Check two things:
   - The components are styled (a solid dark button, a bordered input). If not, the
     matix CSS import (§ 2) is missing.
   - The buttons sit in a row inside a dashed border. If not, the compiler did not
     process the app file, or `@stylex;` does not reach PostCSS (§ 3).

   See `07-troubleshooting.md` for each failure.

3. Run the production build and open the built app or `next start`. Check the same.
4. Toggle the OS to dark mode (or emulate `prefers-color-scheme: dark` in DevTools).
   Colors must flip without a reload.
5. Delete the scratch route before the final commit of Phase 2, or keep it in a
   `__matix__` folder that is excluded from production routes. Say which you did.
