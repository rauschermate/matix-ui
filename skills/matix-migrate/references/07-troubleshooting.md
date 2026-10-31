# Troubleshooting

Symptoms first, then the cause and the fix.

## Components render unstyled

- **The compiler did not process `@matix/*`.** Next.js: add the packages to
  `transpilePackages` and `node_modules/@matix/**` to the PostCSS `include`. Vite: add
  them to `optimizeDeps.exclude` (and `ssr.noExternal` for SSR). Jest: fix
  `transformIgnorePatterns`.
- **No CSS entry.** Next.js/PostCSS: `@stylex;` is missing from the global stylesheet,
  or that stylesheet is not imported in the root layout. Vite: no CSS file is imported
  from the root component.
- **Wrong extension list.** The `include` globs must cover `.js` (matix `dist`) and
  `.ts`/`.tsx` (matix `src` through the `development` export condition).

## `stylex.create should never be called at runtime` / `stylex.props is not a function`

The file that contains the call was not transformed. Check the loader `exclude`, the
`include` globs, and that the Babel plugin is in the config the bundler actually reads
(`babel.config.js` vs `.babelrc` — `.babelrc` does not apply to `node_modules`).

## Styles exist but the wrong ones win (old reset overrides matix)

Unlayered old CSS beats layered StyleX output. Set `useCSSLayers: false` while the old
stylesheet is loaded, and import the StyleX output after the old stylesheet. See
`03-coexistence.md` § 1.

## Theme does not apply

- `createTheme` is not in a `*.stylex.ts` file.
- The token group is imported through a barrel (`@matix/tokens`) instead of the exact
  path (`@matix/tokens/colors.stylex`).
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

## Turbopack errors about Babel

Turbopack support for Babel configs needs Next.js 16.0.3 or later. Upgrade or run
`next dev --webpack`.

## TypeScript: `sx` type errors

- Passing a plain object: `sx` needs a compiled style (`styles.key` from
  `stylex.create`), not `{ color: 'red' }`.
- Passing the old system's `sx` object shape: translate it.
- A wrapper narrowed `sx` with `StyleXStylesWithout<…>`: the property you set is locked
  by that wrapper.

## TypeScript: prop name collisions in an adapter

The old `size` union (`'small' | 'medium'`) and the matix union (`'sm' | 'md'`) clash
when an adapter extends both. Omit the old prop from the base type and map it
explicitly.

## Tests: `Cannot find module '@matix/tokens/colors.stylex'`

Jest needs `transformIgnorePatterns: ['/node_modules/(?!@matix/)']` and the StyleX Babel
plugin in the Babel config Jest reads. Vitest needs `server.deps.inline: [/@matix\//]`
and the `pre` transform from `01-setup-stylex.md`.

## Tests: class name is empty or `undefined`

The transform did not run for that file (extension filter, `NEEDS_COMPILE_RE` did not
match a re-export). Tests should query by role or text anyway.

## Hydration mismatch after migration

The old CSS-in-JS SSR registry is still active and injects styles that differ between
server and client, or the root element gets theme classes only on the client. Apply
matix theme classes in the server-rendered root, and remove the old registry in
Phase 7.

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

`backdrop-filter` is unsupported or the `.css` half of the theme is not imported. It
degrades to a solid surface by design.
