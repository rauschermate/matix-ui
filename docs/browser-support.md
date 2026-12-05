# Browser support

matix/ui targets browsers that support the CSS colour features its tokens are
built from. The floor is:

| Browser        | Minimum | Released |
| -------------- | ------- | -------- |
| Chrome / Edge  | 119     | Oct 2023 |
| Safari (macOS) | 16.4    | Mar 2023 |
| Safari (iOS)   | 16.4    | Mar 2023 |
| Firefox        | 128     | Jul 2024 |

Firefox sets the floor. 128 is also the current ESR, so ESR users are covered.

## What sets the floor

Two CSS features, in the order they were adopted:

**`color-mix()`** — Chrome 111, Safari 16.2, Firefox 113. Every derived token is
a `color-mix()` over a seed variable, which is what lets one seed override
recolour a whole family at paint time.

**Relative colour syntax**, `oklch(from <color> …)` — Chrome 119, Safari 16.4,
Firefox 128. Used to read a seed's own lightness so the browser can pick a
hover direction and an on-colour per seed, with no JavaScript.

## Below the floor

`color-mix()` has no fallback. A browser without it loses derived colours.

Relative colour syntax does, because its failure mode is harsh: the custom
property still accepts the token stream, so `background-color: var(--token)`
becomes invalid at computed-value time and resolves to `transparent` — a hover
state that erases the button rather than just looking plain. Each affected token
therefore declares a literal first and the derived expression inside
`@supports (color: oklch(from red l c h))`:

- `colors.onPrimary`, `colors.onDestructive`
- `colors.primaryHover`, `colors.primaryActive`
- `colors.destructiveHover`, `colors.destructiveActive`

The fallbacks are the exact values those expressions produce for the stock
seeds, so the default palette renders identically either way.

The limit: a fallback is a literal and cannot read a seed. A theme that
overrides only `seeds.primary` gets the stock ramp on those browsers, not its own.
Pin the derived tokens as well if you need to support them:

```ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

const pinned = stylex.createTheme(colors, {
  primaryHover: '#1d4ed8',
  primaryActive: '#1e40af',
  onPrimary: '#ffffff',
});
```

## Themes

The bundled themes ask for more than the token floor, and degrade to a flat
surface without it:

- **Liquid Glass** — `backdrop-filter` (Chrome 76, Safari 9 prefixed, Firefox 103).
  Its optional SVG-backdrop refinement is Blink-only and engine-sniffed, not
  `@supports`-detected, because the `url()` token parses everywhere but only
  renders in Blink. See the note in `apps/web/src/app/layout.tsx`.
- **Skeuomorphic**, **Claymorphic** — gradients and shadows only, no floor above
  the tokens'.

## Other expectations

- `prefers-color-scheme` and `prefers-reduced-motion` for appearance and motion.
- `forced-colors` for the high-contrast path. Every colour token maps to a
  system keyword there, so the derived expressions never reach the screen.
- CSS custom properties and `:focus-visible`.
