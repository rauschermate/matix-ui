# Troubleshooting

Symptoms first, then the cause and the fix.

## Components render unstyled

- **The matix CSS is not imported.** Import `@matixui/components/globals.css` (and
  `@matixui/charts/globals.css` with charts) once in the root layout or the app entry.
  The precompiled classes live only in these files. `01-setup-stylex.md` § 2.
- **No CSS entry.** Next.js/PostCSS: `@stylex;` is missing from the global stylesheet,
  or that stylesheet is not imported in the root layout. Vite: no CSS file is imported
  from the root component.

## App styles get class names but no CSS

The components look right, but `stylex.create` styles in app code do nothing. The
elements have the class names, and the stylesheet has no rules for them.

- **Tailwind v4 under Turbopack removes `@stylex;`.** The shadcn Next.js 16 template
  sends `*.css` through `@tailwindcss/turbopack` (`turbopack.rules` in
  `next.config.ts`). That loader runs before PostCSS and drops the directive from a
  file with `@import "tailwindcss"`. Put `@stylex;` in its own `stylex.css` and add a
  `condition` to the Tailwind rule. `03-coexistence.md` § 1b.
- **`@stylex;` is missing**, or the file that holds it is not imported in the root
  layout.
- **The PostCSS `include` globs miss the file.** Add the folder of the app file.

## Page text is serif, or the page has an 8px margin

The app sets no font on `<body>`, and matix components inherit the font from the page.
Add the body style from `01-setup-stylex.md` § 4.

## An `sx` override works in the build but not in `next dev`

The StyleX option `dev` is `true` for development. See `01-setup-stylex.md` § The `dev`
option. Set `dev: false` in every config, then restart the dev server. If the old
classes stay, delete `.next` and restart again.

## `next dev` keeps an old StyleX error or style after you fix the source

The StyleX PostCSS plugin reads source files outside the CSS import graph, so the
Turbopack cache does not always see the change. Stop the dev server, delete `.next`,
and start it again.

## An `sx` `padding` or `margin` has no effect

matix sets longhands (`paddingBlock`, `paddingInline`, `marginBottom`). StyleX treats a
shorthand as a different property with a lower priority, so the matix longhand wins.
Write longhands in `sx` styles: `paddingBlock` and `paddingInline` instead of
`padding`, `marginBlock` and `marginInline` instead of `margin`.

## Lint: `A require() style import is forbidden` in `babel.config.js` or `postcss.config.js`

`eslint-config-next` forbids `require()`. Use the config files from
`01-setup-stylex.md` § 3: a `babel.config.js` without `require()` and an ESM
`postcss.config.mjs`. Do not rename the Babel config to `.mjs` or `.cjs`: the Next.js
Babel loader rejects those names.

## `stylex.create should never be called at runtime` / `stylex.props is not a function`

The file that contains the call was not transformed. Check the loader `exclude`, the
`include` globs, and that the Babel plugin is in the config the bundler actually reads
(`babel.config.js` vs `.babelrc` — `.babelrc` does not apply to `node_modules`).

## Styles exist but the wrong ones win (old reset overrides matix)

Unlayered CSS beats layered StyleX output. Set `useCSSLayers: false`, and import the
StyleX output after the old stylesheet. See `03-coexistence.md` § 1.

## Theme does not apply

- `createTheme` is not in a `*.stylex.ts` file.
- The token group is imported through a barrel (`@matixui/tokens`) instead of the exact
  path (`@matixui/tokens/colors.stylex`).
- The theme is spread on an element outside the subtree you look at.
- The theme values are computed (template strings with variables, function calls).
  StyleX needs static values or imports of static constants.
- Material theme: only one half is applied. Both the `.css` import with `data-theme`
  and the `.theme` token tuple are needed.

## Class names reference variables nothing defines (`var(--x1abc)` unresolved)

Two compiler passes disagree. In the Next.js Babel + PostCSS setup, both passes must
share the same `plugins` array (the PostCSS config imports it from `babel.config.js`),
the same `aliases`, and the same `unstable_moduleResolution.rootDir`. Mixed StyleX
package versions cause the same symptom.

## Dark mode flips on its own, or does not flip with the app toggle

matix follows `prefers-color-scheme` by default. When the app has a manual toggle, drive
`forceDark` / `forceLight` from that toggle's state (`02-tokens-and-themes.md` § Dark
mode).

## Overlays stack in the wrong order or a tooltip is hidden behind a dialog

Mixed z-index scales. Migrate the whole flow's overlays together, or move the old
system's z-index scale below 1300 or above 1700. `03-coexistence.md` § 4.

## Focus jumps or the page cannot scroll after closing a modal

Two modal systems nested. Do not open an old modal from a matix dialog or the reverse.

## Next.js warns "Babel is being used, SWC is disabled"

Expected when `babel.config.js` exists. If build time matters, use the webpack rule
approach from the matix docs site (`01-setup-stylex.md` § Next.js alternative) and
remove `babel.config.js`.

## `Could not resolve the path to the imported file` for the app's own `.stylex.ts` file

The full message under Turbopack:

```
Error evaluating Node.js code
SyntaxError: /path/to/app/src/app/layout.tsx: Could not resolve the path to the imported file.
Please ensure that the theme file has a .stylex.js or .stylex.ts extension and follows the
rules for defining variables
```

`next dev` and `next build` fail on the first `@/` import of a local `.stylex.ts` file,
for example `import { brand } from '@/theme/brand.stylex'`. The matix packages and
relative imports still work, so a page without such an import passes. First compare
`aliases` in `babel.config.js` with `paths` in `tsconfig.json`: they must point to the same
folder. If they agree, the cause is
`__dirname` in `babel.config.js`. The PostCSS config imports that file, and Turbopack
evaluates the import inside a bundle, where `__dirname` is `/ROOT/`. `aliases` and
`rootDir` then point to a folder that does not exist. Webpack does not have this
problem.

Use `const root = process.cwd()` for `aliases` and `rootDir`, as in
`01-setup-stylex.md` § 3. Run `next` from the app folder. Then stop the dev server,
delete `.next`, and start it again.

## Turbopack errors about Babel

Turbopack support for Babel configs needs Next.js 16.0.3 or later. Upgrade or run
`next dev --webpack`.

## TypeScript: `sx` type errors

- Passing a plain object: `sx` needs a compiled style (`styles.key` from
  `stylex.create`), not `{ color: 'red' }`.
- Passing the old system's `sx` object shape: translate it.
- A wrapper narrowed `sx` with `StyleXStylesWithout<…>`: the property you set is locked
  by that wrapper.

## TypeScript: `Cannot find name 'process'` in copied charts

The CLI copied the chart source, and the app has no Node types. The charts read
`process.env.NODE_ENV`. Run `bun add -d @types/node`. If the `tsconfig` has a `types`
list, add `node` to it.

## TypeScript: prop name collisions in an adapter

The old `size` union (`'small' | 'medium'`) and the matix union (`'sm' | 'md'`) clash
when an adapter extends both. Omit the old prop from the base type and map it
explicitly.

## Tests: `Cannot find module '@matixui/tokens/colors.stylex'`

Jest needs `transformIgnorePatterns: ['/node_modules/(?!@matixui/)']` and the StyleX Babel
plugin in the Babel config Jest reads. Vitest needs `server.deps.inline: [/@matixui\//]`
and the `pre` transform from `01-setup-stylex.md`.

## Tests: class name is empty or `undefined`

The transform did not run for that file (extension filter, `NEEDS_COMPILE_RE` did not
match a re-export). Tests should query by role or text anyway.

## Hydration mismatch after migration

The old CSS-in-JS SSR registry is still active and injects styles that differ between
server and client, or the root element gets theme classes only on the client. Apply
matix theme classes in the server-rendered root, and remove the old registry in
Phase 7.

## Hydration mismatch on `data-style-src` (development only)

React reports a hydration mismatch, and the difference is the line number in a
`data-style-src` attribute (`app:src/components/top-nav.tsx:12`). StyleX adds this
attribute only when `dev` is `true`. After an edit, the dev server sometimes serves a
stale server module whose line numbers differ from the client module. It happened once
in a test app and did not happen again. Restart the dev server. With `dev: false`
(`01-setup-stylex.md` § The `dev` option) StyleX does not add the attribute, so the
mismatch cannot occur.

## Fonts or sizes look different

Set `fontFamily.sans` and `fontSize.base` in the theme to the old values
(`02-tokens-and-themes.md` § A2). Check that the old font is still loaded.

## Icons are too large or too small

Pass `size="1em"` (lucide, Tabler, Heroicons accept `size` or `className`), or wrap the
icon in a span styled with `sx`.

## Build is slower

Babel replaces SWC in Next.js when `babel.config.js` exists. Use the webpack-rule
alternative, or accept it and note it in the report.

## Liquid Glass looks flat

- The page has no backdrop, so the glass has nothing to blur. Add the backdrop and the
  veil from `02-tokens-and-themes.md` § Liquid Glass.
- The veil is too strong. Use 30%, and put the page text on a surface.
- The `.css` half of the theme is not imported.
- The user has `prefers-reduced-transparency: reduce` or `prefers-contrast: more`. The
  surfaces are solid by design.

## Liquid Glass text is hard to read over the photo

The text is not on a surface. Put it in a Card, or use the 80% veil. See
`02-tokens-and-themes.md` § Liquid Glass.

## `next build` stops at a Calendar: `blocking-prerender-current-time-client`

The message is "Next.js encountered the unstable value `new Date()` in a Client
Component". `create-next-app` sets `cacheComponents: true`, and Next.js then prerenders
no component that reads the clock. Calendar reads it to mark today. Put `<Suspense>`
around the Calendar:

```tsx
import { Suspense } from 'react';
import { Calendar } from '@matixui/components/calendar';

export default function Page() {
  return (
    <Suspense>
      <Calendar aria-label="Start date" />
    </Suspense>
  );
}
```

A closed DatePicker or DateRangePicker does not render its Calendar, so it needs no
`Suspense`. A `minDate={new Date()}` in your own component does.
