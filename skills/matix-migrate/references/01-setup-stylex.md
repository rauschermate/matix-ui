# Phase 2: install and configure StyleX

matix ships StyleX source: its packages contain `stylex.create`, `stylex.defineVars`,
and `stylex.createTheme` calls. The StyleX compiler in the consuming app turns them into
atomic class names and one static stylesheet. That compiler must therefore process two
sets of files: the app source and `node_modules/@matix/**`. Every setup below does both.

When a matix release ships precompiled CSS (`@matix/components/globals.css`), the app
only needs the compiler for its own `sx` styles and custom themes. Until then, treat the
compiler as required.

## 1. Install packages

Use the package manager the repo already uses (lockfile tells you). Examples use `bun`;
swap for `npm install`, `pnpm add`, or `yarn add`.

```bash
bun add @matix/components @matix/tokens @matix/core @stylexjs/stylex @base-ui/react
# optional
bun add @matix/charts            # only if the app has charts
bun add @tanstack/react-table@^8.21.3    # only for DataTable. Do not use v9.
```

Compiler packages depend on the bundler:

| Bundler                                  | Dev dependencies                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Next.js (webpack or Turbopack)           | `@stylexjs/babel-plugin @stylexjs/postcss-plugin postcss`                                          |
| Vite, Remix / React Router v7, Astro     | `@stylexjs/unplugin`                                                                               |
| Webpack, Rspack, Rollup, esbuild (plain) | `@stylexjs/unplugin` (or `@stylexjs/babel-plugin` + `@stylexjs/postcss-plugin`)                    |
| Vitest                                   | `@babel/core @babel/preset-typescript @stylexjs/babel-plugin`                                      |
| Jest                                     | `babel-jest @babel/preset-env @babel/preset-react @babel/preset-typescript @stylexjs/babel-plugin` |

Pin the compiler packages to the same minor as `@stylexjs/stylex` (0.18.x today). Mixed
minors produce class names the stylesheet does not define.

## 2. Configure the compiler

### Next.js (App Router or Pages Router)

Next.js picks up `babel.config.js` and `postcss.config.js` automatically. Adding a Babel
config switches app compilation from SWC to Babel; Next prints a warning about it. That
is expected. Works with webpack and with Turbopack on Next.js 16.0.3 and later.

`babel.config.js`

```js
const path = require('path');
const dev = process.env.NODE_ENV !== 'production';

module.exports = {
  presets: ['next/babel'],
  plugins: [
    [
      '@stylexjs/babel-plugin',
      {
        dev,
        runtimeInjection: false,
        enableInlinedConditionalMerge: true,
        treeshakeCompensation: true,
        aliases: { '@/*': [path.join(__dirname, 'src', '*')] },
        unstable_moduleResolution: { type: 'commonJS', rootDir: __dirname },
      },
    ],
  ],
};
```

`postcss.config.js`

```js
const babelConfig = require('./babel.config');

module.exports = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: [
        'src/**/*.{js,jsx,ts,tsx}',
        'app/**/*.{js,jsx,ts,tsx}',
        'pages/**/*.{js,jsx,ts,tsx}',
        'components/**/*.{js,jsx,ts,tsx}',
        'node_modules/@matix/**/*.{js,ts,tsx}',
      ],
      babelConfig: {
        babelrc: false,
        parserOpts: { plugins: ['typescript', 'jsx'] },
        plugins: babelConfig.plugins,
      },
      // false while an unlayered global stylesheet from the old system is still
      // loaded (see 03-coexistence.md); true once matix is the only system.
      useCSSLayers: false,
    },
    autoprefixer: {},
  },
};
```

`next.config.ts` — make sure `@matix/*` is transpiled so the Babel plugin sees it:

```ts
const nextConfig = {
  transpilePackages: ['@matix/components', '@matix/core', '@matix/tokens', '@matix/charts'],
};
export default nextConfig;
```

`app/globals.css` (imported once in `app/layout.tsx`):

```css
@stylex;
```

Put `@stylex;` after any reset or old-system stylesheet import so matix rules come later
in the cascade.

If the repo already has a Babel config (Emotion, styled-components plugins), add the
StyleX plugin to the existing `plugins` array and keep the others until Phase 7.

**Alternative that keeps SWC:** the matix docs site uses a small webpack rule that runs
`babel-loader` with the StyleX plugin only on `*.stylex.ts` / `*.styles.ts` files and on
`node_modules/@matix`, `enforce: 'pre'`, plus the same PostCSS plugin. Copy it from
`apps/web/stylex-webpack-plugin.cjs` and `apps/web/postcss.config.cjs` in the matix repo
when build time with Babel is a problem. It does not work with Turbopack.

### Vite (also Remix / React Router v7 framework mode, Astro with React)

`vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';

export default defineConfig({
  plugins: [
    stylex.vite({
      dev: process.env.NODE_ENV === 'development',
      runtimeInjection: false,
      useCSSLayers: false, // see 03-coexistence.md
      unstable_moduleResolution: { type: 'commonJS', rootDir: __dirname },
    }),
    react(),
  ],
  optimizeDeps: {
    // Pre-bundling would hide matix source from the StyleX plugin.
    exclude: ['@matix/components', '@matix/core', '@matix/tokens', '@matix/charts'],
  },
  ssr: {
    // SSR frameworks: compile matix instead of externalizing it.
    noExternal: ['@matix/components', '@matix/core', '@matix/tokens', '@matix/charts'],
  },
});
```

Import one CSS entry from the root component (Vite appends the generated StyleX CSS to
its CSS assets). Keep the app's existing `index.css`; no `@stylex;` directive is needed
with the unplugin.

Astro: add the same `stylex.vite(...)` under `vite.plugins` in `astro.config.mjs`.

### Webpack, Rspack, Rollup, esbuild without a framework

`@stylexjs/unplugin` exposes `stylex.webpack(...)`, `stylex.rspack(...)`,
`stylex.rollup(...)`, `stylex.esbuild(...)` with the same options as above. Ensure the
loader chain does not exclude `node_modules/@matix`. Create React App (`react-scripts`)
cannot add plugins without `craco` or `react-app-rewired`; propose a move to Vite when
the app is on CRA, and ask before doing it.

### Storybook

Vite builder: add `stylex.vite(...)` to `viteFinal`. Webpack builder: reuse the Babel and
PostCSS config from the Next.js section.

## 3. Test runners

### Vitest

Add a `pre` transform that runs the StyleX Babel plugin over app files and `@matix/*`.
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
    server: { deps: { inline: [/@matix\//] } },
  },
});
```

Tests query by role, label, and text. They do not need the CSS.

### Jest

Add the StyleX plugin to the Babel config Jest uses, and stop Jest from ignoring
`@matix` in `transformIgnorePatterns`:

```js
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  transformIgnorePatterns: ['/node_modules/(?!@matix/)'],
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

## 4. TypeScript and lint

- No extra TypeScript config. Type declarations resolve from the packages.
- Optional: `@stylexjs/eslint-plugin` validates style objects at lint time.
- Add `.matix-migrate/` to `.gitignore`.

## 5. Smoke test

1. Add a scratch route (`/matix-smoke`) or a story that renders:

```tsx
import { Button } from '@matix/components/button';
import { Input } from '@matix/components/input';
import { Card } from '@matix/components/card';

export default function Smoke() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>matix smoke</Card.Title>
      </Card.Header>
      <Card.Body>
        <Input placeholder="Type here" />
        <Button>Solid</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="soft">Soft</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Delete</Button>
      </Card.Body>
    </Card>
  );
}
```

2. Run the dev server. The buttons must be styled (solid dark button, bordered input).
   Unstyled output means the compiler did not process `@matix/*` or the CSS entry is
   missing — see `07-troubleshooting.md`.
3. Run the production build and open the built app or `next start`. Check the same.
4. Toggle the OS to dark mode (or emulate `prefers-color-scheme: dark` in DevTools).
   Colors must flip without a reload.
5. Delete the scratch route before the final commit of Phase 2, or keep it in a
   `__matix__` folder that is excluded from production routes. Say which you did.
