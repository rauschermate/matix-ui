# matixui

Copy the matix/ui source into your project. You own the copied code and can change it.
If you prefer to install packages instead, use `@matixui/components` from npm.

Docs: [matixui.com](https://matixui.com)

## Start

Run these commands from the root of your project:

```bash
npx matixui init
npx matixui add button dialog
```

`init` writes `matix.json` and copies the design tokens and the core utilities. `add`
copies each component, the internal modules it needs, and installs its npm packages
(`@base-ui/react`, `@stylexjs/stylex`, `@tanstack/react-table` for the data table). The
CLI uses the package manager of your lockfile.

```
src/
├── tokens/              colors.stylex.ts, spacing.stylex.ts, themes/, appearance.css
├── lib/matix/           sx(), MatixProvider, hooks, animation styles
└── components/
    ├── ui/              button/, dialog/, _utils/, _icons/
    └── charts/          line-chart/, core/, internal/
```

The copied files import each other through relative paths. You need no `tsconfig`
paths and no StyleX `aliases`.

## Commands

| Command                   | What it does                                                  |
| ------------------------- | ------------------------------------------------------------- |
| `matixui init`            | Writes `matix.json`, copies the tokens and the core utilities |
| `matixui add <names...>`  | Copies components and charts, with their dependencies         |
| `matixui add --all`       | Copies every component and chart                              |
| `matixui list`            | Lists the component and chart names                           |
| `matixui diff [names...]` | Shows how your copies differ from this CLI version            |
| `matixui appearance`      | Regenerates `appearance.css` from your tokens                 |

Options: `--cwd <dir>`, `--overwrite`, `--dry-run`, `--no-install`. `init` also takes
`--tokens`, `--lib`, `--components` and `--charts` to choose the directories.

If a copied file differs from the CLI version, `add` keeps your file. The file differs if
you changed it or an older CLI version wrote it. Run `matixui diff` to see the changes, and
`matixui add <name> --overwrite` to take the new version.

## Set up StyleX

The copied source is StyleX source, so your app compiles it. For Next.js, install the
compiler:

```bash
bun add -d @stylexjs/babel-plugin@~0.19 @stylexjs/postcss-plugin@~0.19 postcss autoprefixer
```

```js
// babel.config.js
// Turbopack also evaluates this file inside its PostCSS config bundle, where
// __dirname is "/ROOT/". Next runs from the app folder, so use the cwd.
const root = process.cwd();

module.exports = {
  presets: ['next/babel'],
  plugins: [
    [
      '@stylexjs/babel-plugin',
      {
        dev: false,
        runtimeInjection: false,
        enableInlinedConditionalMerge: true,
        treeshakeCompensation: true,
        unstable_moduleResolution: { type: 'commonJS', rootDir: root },
      },
    ],
  ],
};
```

```js
// postcss.config.mjs
import babelConfig from './babel.config.js';

export default {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: ['src/**/*.{js,jsx,ts,tsx}'],
      babelConfig: {
        babelrc: false,
        parserOpts: { plugins: ['typescript', 'jsx'] },
        plugins: babelConfig.plugins,
      },
      useCSSLayers: false,
    },
    autoprefixer: {},
  },
};
```

```css
/* src/app/globals.css */
@stylex;
```

Keep `unstable_moduleResolution` as `commonJS`. StyleX names each token variable from
the path of its file. `matixui appearance` computes the names the same way, so a different
resolution breaks the light and dark toggle.

The charts read `process.env.NODE_ENV`. If your project has no `@types/node`, add it. If
your `tsconfig` has a `types` list, add `node` to it.

## Light and dark

The tokens follow `prefers-color-scheme`. To force one appearance, import
`src/tokens/appearance.css` once and put `class="dark"` or `class="light"` on `<html>`
or on a subtree.

`appearance.css` holds the hashed names of your token variables. `init` writes it. If
you change a token file, move the tokens directory, or rename your package, run
`matixui appearance` again.

## Server components

The overlay components are client components. In a Server Component, import their named
parts, for example `DialogRoot` and `DialogTrigger`. `Dialog.Root` is not available
across the server and client boundary.
