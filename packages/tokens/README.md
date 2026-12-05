# @matixui/tokens

Design tokens and themes for [matix/ui](https://github.com/rauschermate/matix-ui). The
tokens are StyleX variables, so you can read them in your own styles and replace them
with `stylex.createTheme()`.

Docs: [matixui.com/guides/theming](https://matixui.com/guides/theming)

## Install

```bash
bun add @matixui/tokens @stylexjs/stylex
```

`@matixui/components` and `@matixui/charts` install this package for you. Add it yourself
when your app code imports tokens.

## Use the tokens

Import each token group from its exact path, not from the barrel:

```ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { spacing } from '@matixui/tokens/spacing.stylex';

const styles = stylex.create({
  panel: {
    color: colors.fgBase,
    backgroundColor: colors.bgSubtle,
    paddingBlock: spacing['4'],
  },
});
```

The groups are `seeds`, `colors`, `spacing`, `radii`, `typography`, `shadows`, `surface`,
and `charts`. `motion`, `z-index`, and `hooks` are compile-time constants. Use their values
at runtime or in CSS, not inside your own `stylex.create()`.

## Make a theme

Each color family comes from one seed. Change the seed, and the hover, active, soft, and
text colors follow. Put `createTheme()` calls in a `.stylex.ts` file.

```ts
// brand.stylex.ts
import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';

export const brand = stylex.createTheme(seeds, { primary: '#2563eb' });
```

A theme that changes `seeds` must go on `<html>`.

## Bundled themes

Swiss is the default. The base tokens are the Swiss theme, so you install nothing.

Modern needs its stylesheet and its token overrides on the same element:

```tsx
import '@matixui/tokens/themes/modern.css';
import { modernTokens } from '@matixui/tokens/themes/modern.theme';
import * as stylex from '@stylexjs/stylex';

<html lang="en" data-theme="modern" {...stylex.props(...modernTokens)}>
```

Liquid Glass, Skeuomorphic, and Claymorphic use the same pattern. They are experimental.
The package also exports `high-contrast`, `density-compact`, and `density-comfortable`.

## Light and dark

The tokens follow the `prefers-color-scheme` setting of the OS. For a manual toggle,
import the appearance stylesheet once:

```tsx
import '@matixui/tokens/appearance.css';
```

Then put the class `dark` or `light` on `<html>`.

## Browser support

The derived colors need `color-mix()` and relative color syntax: Chrome 119, Safari 16.4,
Firefox 128, or later.

## License

MIT
