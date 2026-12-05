# Phase 4: coexistence

Two systems share the page while a migration is in progress, and permanently for a
partial scope. This file makes that safe.

## Principle

Neither system may style the other's elements. matix uses atomic single-class selectors
and never targets element names. Problems come from the old side: global resets, element
selectors, runtime-injected styles, portals, and two sources of truth for theme values.

## 1. CSS resets and cascade layers

Keep the old reset (`CssBaseline`, `antd/dist/reset.css`, Bootstrap Reboot, Tailwind
preflight, Chakra `CSSReset`, Mantine `styles.css`) until Phase 7. matix needs only
`box-sizing: border-box`, which every reset provides.

The cascade rule that bites: **unlayered CSS beats layered CSS**, whatever the
specificity. The precompiled matix CSS (`@matixui/*/globals.css`) is unlayered. Its rules
use ID-level specificity (`:not(#\#)`), so they also beat unlayered old resets such as
`button { background: transparent }`.

Decision: set StyleX `useCSSLayers: false` in the app, always. Do not change it in
Phase 7. With `true`, the app's StyleX rules go into `@layer`, and every unlayered matix
rule beats them. For example, an `sx` `paddingTop` loses to the `padding` of the matix
component. With `false`, the app rules use the same specificity scheme as the matix
rules.

Load order: import the old stylesheet first and the StyleX output (`@stylex;` or the
Vite CSS entry) after it.

## 1b. Tailwind v4 loader under Turbopack

The shadcn Next.js 16 template sends every CSS file through the Tailwind loader:

```ts
// next.config.ts (template)
turbopack: {
  rules: {
    '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
  },
},
```

That loader runs before PostCSS. In a file with `@import "tailwindcss"`, it removes the
`@stylex;` directive. The app's `stylex.create` classes then get names but no CSS rules,
and nothing reports an error. The matix components still look right, because their CSS
comes from the precompiled `globals.css`.

The fix has two parts:

1. Put `@stylex;` in its own file, and import it after `globals.css`:

   ```css
   /* app/stylex.css */
   @stylex;
   ```

   ```tsx
   // app/layout.tsx
   import '@matixui/components/globals.css';
   import './globals.css'; // @import "tailwindcss"; and the old tokens
   import './stylex.css';
   ```

2. Keep the Tailwind loader off that file with a `condition` on the rule:

   ```ts
   // next.config.ts
   turbopack: {
     rules: {
       '*.css': {
         condition: { all: [{ not: 'foreign' }, { not: { path: /stylex\.css$/ } }] },
         loaders: ['@tailwindcss/turbopack'],
         as: '*.css',
       },
     },
   },
   ```

   `{ not: 'foreign' }` also keeps the loader off CSS from `node_modules`, such as the
   matix `globals.css`.

Check: add a style with a unique value (`outlineOffset: '7px'`) to a page, run
`next build`, and search `.next/static/chunks/*.css` for `outline-offset:7px`. In
Phase 7, when Tailwind leaves, remove the rule and move `@stylex;` back into
`globals.css` if you like.

## 2. Runtime CSS-in-JS

Emotion and styled-components inject `<style>` tags at runtime. They come later in the
document than the static StyleX sheet, so on equal specificity they win. This only
matters when both target the same element. Rules:

- Never wrap a matix component: no `styled(Button)`, no `css` prop on a matix element,
  no MUI `sx` on matix. Use matix `sx`.
- Do not put a matix component inside an old-system slot that styles its children
  through descendant selectors (`& > button`). Move the matix component out of that
  parent or migrate the parent first.
- Keep the SSR style registry of the old system until Phase 7.

## 3. Fonts and base typography

matix `fontFamily.sans` defaults to the system stack. Set it to the old font in the theme
(Path A and C) so both systems look identical. Keep the old font loading
(`next/font`, `@font-face`, `<link>`) untouched. Body font size: matix components use
14px; if the old body is 16px, set `fontSize.base` in the theme or accept the change.
When the old reset and body styles leave in Phase 7, add the token body style from
`01-setup-stylex.md` § 4, or the page falls back to the browser serif font.

## 4. z-index and portals

Both systems render overlays into `document.body`. Stacking follows z-index and DOM
order. matix constants: dropdown 1000, sticky 1100, overlay 1300, modal 1400, popover
1500, tooltip 1600, toast 1700. They are not themeable.

| matix layer | z-index | Components                                                  |
| ----------- | ------- | ----------------------------------------------------------- |
| `overlay`   | 1300    | Dialog, AlertDialog, Drawer backdrops                       |
| `modal`     | 1400    | Dialog, AlertDialog, Drawer popups                          |
| `popover`   | 1500    | Popover, Menu, Select, Combobox, NavigationMenu, DatePicker |
| `tooltip`   | 1600    | Tooltip                                                     |
| `toast`     | 1700    | Toast viewport                                              |

| Old system   | Modal            | Popover / menu | Tooltip | Toast |
| ------------ | ---------------- | -------------- | ------- | ----- |
| MUI          | 1300             | 1300 (Popover) | 1500    | 1400  |
| Ant Design   | 1000             | 1050           | 1070    | 1010  |
| Chakra       | 1400             | 1500           | 1800    | 1700  |
| Mantine      | 200              | 300            | 300     | 400   |
| Bootstrap    | 1055             | 1000           | 1080    | 1090  |
| Radix Themes | none (DOM order) |                |         |       |

Mixed stacks can invert (an old tooltip under a matix dialog). Mitigation:

- Migrate overlays per user flow, not per component type: a dialog and every menu,
  select, and tooltip that opens inside it move together.
- When a mix is unavoidable, adjust the old system's z-index scale (its theme) to sit
  below matix (`< 1300`) or above (`> 1700`), whichever the flow needs. Do not fork
  matix values.

## 5. Focus traps and scroll locks

Two modal systems nested inside each other fight over focus and `body` scroll lock. Do
not open an old modal from a matix dialog or the reverse. Same rule as above: migrate a
flow's overlays together. Toast is safe to mix.

## 6. One source of truth for theme values

For "keep the current look" both themes must agree. Do not copy hex values twice.

```ts
// src/theme/tokens.ts — plain data, no framework imports
export const palette = {
  primary: '#2563eb',
  primaryDark: '#60a5fa',
  bg: '#ffffff',
  bgDark: '#0b0f19',
  // ...
} as const;
```

The old provider (`createTheme({ palette: { primary: { main: palette.primary } } })`)
and the matix theme (`stylex.createTheme(seeds, { primary: { default: palette.primary,
[DARK]: palette.primaryDark } })`) both import it. StyleX accepts imported string
constants as long as the file is statically analyzable (no computed values, no
functions).

## 7. Dark mode signal

Both systems must flip on the same event. Find the old signal (a class, a data
attribute, a context) and drive matix's `forceDark` / `forceLight` from it
(`02-tokens-and-themes.md` § Dark mode). Never leave matix on `prefers-color-scheme`
while the old system uses a manual toggle; the two halves of one screen would disagree.

## 8. Forms

- Native controls first: matix `Input`, `Textarea`, `Checkbox`, `Switch` render native
  elements, so `react-hook-form` `register()` and Formik `getFieldProps()` work by
  spreading (`name`, `onChange`, `onBlur`, `ref`).
- Value-first callbacks (`Select`, `Combobox`, `RadioGroup`, `NumberField`, `Slider`,
  `DatePicker`) use `Controller` / `useController` and call `field.onChange(value)`.
- An old `FormControl` wrapper around a matix `Input` works short-term. Replace it with
  `Field` when you migrate that form.
- Validation libraries (zod, yup) are unaffected.

## 9. Icons

Keep the icon package. Pass `size="1em"` (or `className` on the SVG, which is not a
matix element) so icons scale with the matix control.

## 10. Import boundaries for a partial scope

Write the boundary in `MIGRATION.md`: which folders are matix-only. Enforce it with
lint so the old system cannot creep back in:

```js
// eslint.config.js (flat) — inside the migrated folder(s)
{
  files: ['src/features/billing/**/*.{ts,tsx}'],
  rules: {
    'no-restricted-imports': ['error', {
      paths: [{ name: '@mui/material', message: 'This folder is migrated to matix/ui.' }],
      patterns: ['@mui/*', '@emotion/*', '@chakra-ui/*', 'antd', 'antd/*', '@mantine/*', 'react-bootstrap', '@heroui/*', '@/components/ui/*'],
    }],
  },
}
```

Add the reverse rule (no `@matixui/*` outside the scope) only when the user wants a strict
boundary.

## 11. Bundle size while both systems live

The bundle grows during coexistence: both runtimes ship. Say this in the report. For a
partial scope, measure the migrated route(s) with `bundle-size.mjs --routes`
(`05-performance-report.md` § Per-route first load), and present total size as
"expected to drop after cleanup".

## 12. Removal plan (for later)

Keep this list in `MIGRATION.md` so the team can finish later:

1. Remaining old-system imports (from `inventory.mjs --progress`).
2. Old provider(s) and SSR registries to remove.
3. Global stylesheets and resets to remove; the minimal reset to keep.
4. Packages to uninstall (library, styling runtime, plugins, icon sets).
5. Config to delete (Tailwind config, Emotion Babel plugin, PostCSS plugins).
6. Lint boundary rules to remove.
