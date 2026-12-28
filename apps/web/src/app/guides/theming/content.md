---
title: Theming
description: How matix/ui theming works, creating custom themes with stylex.createTheme(), manual dark mode toggle, brand token customization, and high-contrast mode.
---

matix/ui themes are browser-native. Light mode, dark mode, and high-contrast mode are all handled via CSS media queries baked into the token definitions — no JavaScript, no React context, no hydration mismatch. The browser resolves the correct theme before first paint.

---

## Supported Styling Model

matix/ui deliberately uses one visual customization system. Choose documented component props and variants, apply a matix or custom StyleX theme, or use the typed `sx` prop for a per-instance override.

Styled component roots do not expose `className` as a general styling escape hatch. Generated classes, internal selectors, undocumented CSS variables, and DOM structure are not stable override targets. Plain CSS, CSS Modules, and Tailwind are therefore not supported component-styling paths. Unstyled composition primitives may still forward native classes when matix does not own their appearance. A class that reaches a styled part anyway, from a `render` element or a `{...stylex.props()}` spread, is added to the part's own classes. It never replaces them, and the matix value wins a conflict.

Default components use matix's precompiled styles. Configure the StyleX compiler in your application only when authoring custom themes or `sx` styles. For surrounding application layout, use a wrapper or an `sx` layout rule on the component.

### Dynamic values in sx {#dynamic-values}

For a value that you know only at runtime, such as a label color from your data or a measured width, pass a StyleX dynamic style to `sx`. The component puts the class and the inline value on the same element.

```tsx live=dynamic-sx
const styles = stylex.create({
  tone: (color: string) => ({ color, borderColor: color }),
  width: (width: string) => ({ width }),
});

{labels.map((label) => (
  <Badge key={label.name} variant="outline" sx={styles.tone(label.color)}>
    {label.name}
  </Badge>
))}
<Button variant="outline" sx={styles.width('240px')}>
  Assign
</Button>
```

---

## How It Works

All color tokens are defined with `stylex.defineVars()` in `@matixui/tokens`. Each token has three values:

- **default** — used in light mode
- **`@media (prefers-color-scheme: dark)`** — used when the OS is in dark mode
- **`@media (forced-colors: active)`** — used in Windows High Contrast Mode, mapped to system colors

```tsx
// @matixui/tokens — colors.stylex.ts (abbreviated)
import * as stylex from '@stylexjs/stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC   = '@media (forced-colors: active)';

export const colors = stylex.defineVars({
  bgBase:       { default: '#ffffff', [DARK]: '#09090b', [HC]: 'Canvas'     },
  fgBase:       { default: '#09090b', [DARK]: '#fafafa', [HC]: 'CanvasText' },
  border:       { default: '#e4e4e7', [DARK]: '#27272a', [HC]: 'CanvasText' },
  borderStrong: { default: '#a1a1aa', [DARK]: '#52525b', [HC]: 'CanvasText' },
  // ... all color tokens follow this shape
});
```

StyleX compiles these into nested `@media` rules inside the `:root` declaration. No JavaScript runs. No context reads happen. The browser does all the work.

Spacing, radii, typography, shadows, surface, and the chart palette are `defineVars` CSS variables too, so a theme can override them. Only motion and z-index use `stylex.defineConsts()`. The compiler inlines them, and you cannot theme them.

---

## Seeds and Derived Tokens

Each color family grows from one seed. The seeds live in `@matixui/tokens/seeds.stylex` — one each for `primary`, `destructive`, `success`, `warning` and `info`. Every other token in a family is a `color-mix()` over its seed variable, so overriding the seed recolors the family and the browser does the arithmetic at paint time.

```tsx
import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';

// One value. Hover, active, the tinted soft background and the text
// that sits on the fill all follow.
export const blueTheme = stylex.createTheme(seeds, {
  primary: '#2563eb',
});
```

### Put a seeds theme on html

A seeds theme works only on `<html>`. The derived tokens are declared on `:root`, and CSS resolves each `color-mix()` once there. A seeds theme on `<body>` or on a subtree changes the seed variable. It does not change the derived colors. The solid Badge, for example, keeps its default color.

```tsx
// app/layout.tsx
import * as stylex from '@stylexjs/stylex';
import { blueTheme } from '../tokens/blue-theme.stylex';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" {...stylex.props(blueTheme)}>
      <body>{children}</body>
    </html>
  );
}
```

To scope a theme to a subtree, override `colors` (and `surface`, and so on), not `seeds`. The next section shows how. The bundled themes contain seeds, so apply them to `<html>` too.

Two decisions can't be expressed as a plain mix, so the tokens read the seed's own OKLab lightness with relative color syntax:

- **Hover direction.** A fill gains contrast against the page by darkening in light appearance and lightening in dark — except near the extremes, where it can only move one way. A near-black primary lightens on hover in both appearances.
- **On-color.** `onPrimary` and `onDestructive` flip between near-white and near-black at the lightness where black text overtakes white, so a seed override can't leave pale text on a pale fill.

```tsx
// colors.stylex.ts — how a derived token is written
const NO_RCS = '@supports not (color: oklch(from red l c h))';

primaryHover: {
  default: `color-mix(in oklab, ${seeds.primary} 78%,
    oklch(from ${seeds.primary} clamp(0, (0.35 - l) * infinity, 1) 0 h))`,
  // ... [DARK] branch, then [HC]
  // Literal fallback, for browsers without relative color syntax.
  [NO_RCS]: { default: '#434346', [DARK]: '#b4b4b4', [HC]: 'Highlight' },
},
```

Mixes interpolate in `oklab`, never `oklch`. OKLCH interpolates the hue channel, so an anchor with any chroma at all pulls the seed's hue toward its own — a lime seed mixed into zinc-950 lands on teal. OKLab scales the a/b pair and preserves hue.

Pin a derived token whenever the design wants a specific value. A pin always wins over the derivation.

### The primary scale

The [Customize](/customize) page can also write a Tailwind-shaped ramp from the same seed, as `--mtx-primary-50` through `--mtx-primary-950`. Select a primary color there, then copy the CSS. The token packages do not set these variables. Step 500 is the seed itself, but a near-black seed becomes step 950 and a near-white seed becomes step 50. Step 50 is always the lightest step. No component reads the ramp — it exists so app code can reach the user's primary at a specific tint.

```css
.callout {
  background: var(--mtx-primary-50);
  border-left: 3px solid var(--mtx-primary-500);
  color: var(--mtx-primary-900);
}
```

Derived tokens need `color-mix()` and relative color syntax: Chrome 119, Safari 16.4, Firefox 128 and up. Tokens using relative color syntax carry an `@supports` fallback, so older browsers get the stock ramp rather than a broken one.

---

## Creating a Custom Theme

Use `stylex.createTheme()` to override any subset of the color tokens. Unspecified tokens fall back to their defaults.

```tsx
// brand-theme.stylex.ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

const DARK = '@media (prefers-color-scheme: dark)';

export const brandTheme = stylex.createTheme(colors, {
  primary:        '#6366f1',  // Indigo 500
  onPrimary:      '#ffffff',
  primaryHover:   '#4f46e5',  // Indigo 600
  primaryActive:  '#4338ca',  // Indigo 700
  borderFocus:    '#6366f1',
  bgSubtle: { default: '#f5f3ff', [DARK]: '#1e1b4b' },  // Violet 50, Indigo 950
  bgMuted:  { default: '#ede9fe', [DARK]: '#312e81' },  // Violet 100, Indigo 900
  // All other tokens keep their defaults
});
```

A plain value replaces the token in light and in dark mode. Give each background and text color a `[DARK]` value, or the dark text color can land on a light background. If your app has a manual toggle, see [Themes and a manual toggle](#themes-and-a-manual-toggle).

Apply the theme by spreading it onto any wrapping element:

```tsx
// app/layout.tsx (Next.js App Router)
import '@matixui/components/globals.css';
import * as stylex from '@stylexjs/stylex';
import { brandTheme } from '../tokens/brand-theme.stylex';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body {...stylex.props(brandTheme)}>
        {children}
      </body>
    </html>
  );
}
```

The theme applies to all matix/ui components inside the wrapped element. You can nest themes to scope them to specific subtrees.

```tsx
// Scoping a theme to a specific section of the UI
import * as stylex from '@stylexjs/stylex';
import { brandTheme } from './brand-theme.stylex';

export function MarketingSection({ children }: { children: React.ReactNode }) {
  return (
    <section {...stylex.props(brandTheme)}>
      {children}
    </section>
  );
}
```

Overlays do not follow a subtree theme. Dialog, Popover, Menu, Select, Tooltip, Drawer, and Toast render in a portal in `<body>`, outside the themed subtree. Put an app-wide theme on `<html>`. A `colors` theme also works on `<body>`.

For a subtree theme, pass `container` to the Portal of a Dialog, Popover, Menu, Tooltip, or Drawer. Give it a ref to an element inside the themed subtree. Select and Toast have no `container`, so they use the page theme.

---

## Manual Dark Mode Toggle

By default, the tokens follow the OS `prefers-color-scheme` setting. For a manual toggle, import the appearance stylesheet once, next to the component styles:

```tsx
import '@matixui/components/globals.css';
import '@matixui/tokens/appearance.css';
```

Then put one class on `<html>`. `dark` forces dark and `light` forces light. With neither class, the tokens follow the OS. The attribute `data-appearance="dark"` or `"light"` works the same way.

Every token with a dark branch follows the class. Dialogs, popovers, menus, toasts, and tooltips render in a portal inside `<body>`, so they follow the class on `<html>` too. A script compiles the stylesheet from the token sources, so its values cannot drift from the tokens. Forced-colors mode still wins over the class.

The class also works on a subtree. The preview below puts `light` on one wrapper and `dark` on the other:

```tsx live=appearance
import '@matixui/components/globals.css';
import '@matixui/tokens/appearance.css';

<div className="light">
  <Card>…</Card>
</div>
<div className="dark">
  <Card>…</Card>
</div>
```

### Tokens with a dark branch

| Group                          | Dark branch                                                                                     | Same in light and dark                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `seeds`                        | All five                                                                                        | —                                            |
| `colors`                       | All tokens. `destructive`, `success`, `warning`, and `info` read their seed, so they follow it. | —                                            |
| `surface`                      | `bg`, `bgSubtle`, `borderColor`                                                                 | `blur`, `borderWidth`, `shadow`, `innerGlow` |
| `shadows`                      | All seven, including the `ring` offset colour                                                   | —                                            |
| `charts`                       | All eight series                                                                                | —                                            |
| `spacing`, `radii`, typography | —                                                                                               | All tokens                                   |

### No flash in Next.js

The class must be on `<html>` before first paint. `next-themes` does this: it adds an inline script that reads the stored choice, or the OS setting, and sets the class before the page renders. You need no client wrapper around the app.

```tsx
// app/layout.tsx
import '@matixui/components/globals.css';
import '@matixui/tokens/appearance.css';
import { ThemeProvider } from 'next-themes';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The server HTML has no class. The script adds it before hydration.
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

```tsx
// components/appearance-toggle.tsx
'use client';

import { useTheme } from 'next-themes';
import { Button } from '@matixui/components/button';

export function AppearanceToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button variant="ghost" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
      Toggle appearance
    </Button>
  );
}
```

Without `next-themes`, write the same script yourself. Keep it inline in `<head>`, so it runs before first paint:

```tsx
// app/layout.tsx
const appearanceScript = `try {
  var a = localStorage.getItem('appearance');
  if (a === 'dark' || a === 'light') document.documentElement.classList.add(a);
} catch (e) {}`;

<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: appearanceScript }} />
  </head>
  ...
</html>

// The toggle
function setAppearance(next: 'light' | 'dark') {
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(next);
  localStorage.setItem('appearance', next);
}
```

### Themes and a manual toggle

The token half of the bundled themes (Swiss, Modern, Liquid Glass, Skeuomorphic, Claymorphic) follows the class. Their `--mtx-*` hook stylesheets follow it too.

A `[DARK]` branch in your own `createTheme()` follows the OS, not the class. For a manual toggle, keep the appearance out of the theme. Point the theme at your own CSS variables, and set those variables for each appearance in plain CSS:

```tsx
// brand-theme.stylex.ts
import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';

export const brandSeeds = stylex.createTheme(seeds, {
  primary: 'var(--brand-primary)',
});
```

```css
/* brand.css */
:root,
.light {
  --brand-primary: #4f46e5;
}
.dark {
  --brand-primary: #818cf8;
}
@media (prefers-color-scheme: dark) {
  :root:not(.light) {
    --brand-primary: #818cf8;
  }
}
```

---

## Brand Token Customization

The token shape in `@matixui/tokens` is intentionally minimal. Every token that varies between light and dark mode is a `defineVars` CSS variable. All you need to do to apply a brand color is override `primary`, `onPrimary`, `primaryHover`, and `primaryActive`.

```tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

// Example: Violet brand
export const violetTheme = stylex.createTheme(colors, {
  primary:        '#7c3aed',  // Violet 600
  onPrimary:      '#ffffff',
  primaryHover:   '#6d28d9',  // Violet 700
  primaryActive:  '#5b21b6',  // Violet 800
  borderFocus:    '#7c3aed',
});

// Example: Rose brand
export const roseTheme = stylex.createTheme(colors, {
  primary:        '#e11d48',  // Rose 600
  onPrimary:      '#ffffff',
  primaryHover:   '#be123c',  // Rose 700
  primaryActive:  '#9f1239',  // Rose 800
  borderFocus:    '#e11d48',
});
```

Because these are CSS variables scoped to a DOM element, you can even apply different themes to different parts of the same page:

```tsx
// Two themed sections on the same page
<div {...stylex.props(violetTheme)}>
  <Button variant="solid">Primary action</Button>   {/* violet */}
</div>

<div {...stylex.props(roseTheme)}>
  <Button variant="solid">Danger action</Button>    {/* rose */}
</div>
```

---

## Liquid Glass

Liquid Glass copies the macOS controls: capsule buttons and frosted surfaces. It is experimental. Use it for an app with a photo or a colorful background. On a plain page the glass has nothing to blur, so it looks flat and gray. For dense data or long text, use Swiss or Modern.

### The backdrop and the veil

The theme styles the components, not the page. The page needs two fixed layers behind the content:

- **The backdrop** is your photo or gradient. The glass blurs it.
- **The veil** covers the backdrop with 30% of the page color, so the photo does not compete with the content and still shows through the glass.

The veil is a layer behind the content, not a wrapper around it. A `backdrop-filter` on an ancestor hides the photo from the glass inside it.

```tsx
// app/layout.tsx
import '@matixui/components/globals.css';
import '@matixui/tokens/themes/liquid-glass.css';
import '@matixui/tokens/appearance.css';
import './globals.css'; // your StyleX stylesheet, with @stylex;
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { fontFamily, fontSize, lineHeight } from '@matixui/tokens/typography.stylex';
import { liquidGlassTokens } from '@matixui/tokens/themes/liquid-glass.theme';

const SOLID = '@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)';

const styles = stylex.create({
  body: {
    margin: 0,
    // Keeps the two layers with a negative z-index above the page background.
    isolation: 'isolate',
    backgroundColor: colors.bgBase,
    color: colors.fgBase,
    fontFamily: fontFamily.sans,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
  },
  layer: { position: 'fixed', inset: 0, pointerEvents: 'none' },
  backdrop: {
    zIndex: -2,
    backgroundImage: 'url(/backdrop.jpg)',
    backgroundPosition: 'center',
    backgroundSize: 'cover',
  },
  veil: {
    zIndex: -1,
    backgroundColor: {
      default: `color-mix(in srgb, ${colors.bgBase} 30%, transparent)`,
      [SOLID]: colors.bgBase,
    },
  },
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="liquid-glass" {...stylex.props(...liquidGlassTokens)}>
      <body {...stylex.props(styles.body)}>
        <div aria-hidden="true" {...stylex.props(styles.layer, styles.backdrop)} />
        <div aria-hidden="true" {...stylex.props(styles.layer, styles.veil)} />
        {children}
      </body>
    </html>
  );
}
```

### What must sit on a surface

A Card, Sidebar, Dialog, Drawer, or Popover is a surface: its fill keeps text legible over all photos. A ghost Card has no fill, so it is not a surface. Put all text, ghost and link buttons, and line tabs on a surface. The page header and the tabs go in one Card:

```tsx
import { Card } from '@matixui/components/card';
import { TabsList, TabsPanel, TabsRoot, TabsTab } from '@matixui/components/tabs';

export function HomePage() {
  return (
    <TabsRoot defaultValue="devices">
      <Card>
        <Card.Header>
          <Card.Title as="h1">Home</Card.Title>
        </Card.Header>
        <Card.Body>
          <TabsList>
            <TabsTab value="devices">Devices</TabsTab>
            <TabsTab value="energy">Energy</TabsTab>
          </TabsList>
        </Card.Body>
      </Card>
      <TabsPanel value="devices">
        <Card>
          <Card.Body>All devices are on.</Card.Body>
        </Card>
      </TabsPanel>
    </TabsRoot>
  );
}
```

### Text directly on the page

If titles, body text, or ghost controls must sit directly on the page, use a stronger veil. Replace the `veil` style in the layout:

```tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

const SOLID = '@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)';

const styles = stylex.create({
  veil: {
    zIndex: -1,
    backgroundColor: {
      default: `color-mix(in srgb, ${colors.bgBase} 80%, transparent)`,
      [SOLID]: colors.bgBase,
    },
    backdropFilter: { default: 'blur(12px)', [SOLID]: 'none' },
  },
});
```

This veil hides most of the photo, so the glass looks almost solid. If your photo is almost black in light mode or almost white in dark mode, raise 80% to 90%.

### Surfaces inside surfaces

Use one layer of glass. A blur inside a blurred surface sees only its parent, so it costs GPU time and shows nothing. matix turns off the blur of the controls, Cards, and Tables inside a surface. Do not add your own `backdropFilter` there.

A Table in a Card has its own border. For a Table that fills the Card, remove the border with `contained={false}`:

```tsx
import { Card } from '@matixui/components/card';
import { Table } from '@matixui/components/table';

export function DevicesCard() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Devices</Card.Title>
      </Card.Header>
      <Table contained={false}>
        <Table.Head>
          <Table.Row>
            <Table.Header>Name</Table.Header>
            <Table.Header>Room</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Lamp</Table.Cell>
            <Table.Cell>Hall</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </Card>
  );
}
```

### Change the tint

The tint has two parts. `--mtx-glass-tint` colors the rim of the solid button, and `colors.primary` colors its fill. Set the tint once, and point the primary tokens at it:

```css
/* app/tint.css, imported in the root layout after the theme stylesheet */
:root:root[data-theme='liquid-glass'] {
  --mtx-glass-tint: #7c3aed;
}
```

```tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

const HC = '@media (forced-colors: active)';
const TINT = 'var(--mtx-glass-tint)';

// <body {...stylex.props(styles.body, styles.tint)}>
const styles = stylex.create({
  tint: {
    [colors.primary]: { default: TINT, [HC]: 'Highlight' },
    [colors.primaryHover]: {
      default: `color-mix(in oklab, ${TINT} 90%, white)`,
      [HC]: 'Highlight',
    },
    [colors.primaryActive]: {
      default: `color-mix(in oklab, ${TINT} 90%, black)`,
      [HC]: 'Highlight',
    },
  },
});
```

- The doubled `:root` lets the rule win over the dark rule of the theme.
- Do not use `createTheme(colors, …)` on `<body>` for this. It resets each color that you do not list to the Swiss default.
- Pick a tint with 4.5:1 contrast against white. Your tint also replaces the darker blue that the theme uses for `prefers-contrast: more`.

### Accessibility settings

The theme reads two media queries, and you need no code for the components:

| Setting                                | What changes                                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `prefers-reduced-transparency: reduce` | Surfaces and fields are solid, with no blur                                                                 |
| `prefers-contrast: more`               | The same, with visible borders, stronger muted text, and a darker primary, so white text has 4.5:1 contrast |

Your own layers must do the same. The `SOLID` query in the layout does this for the veil.

White text on the default macOS blue has about 3.5:1 to 4.2:1 contrast, below the 4.5:1 of WCAG AA. If your app must meet AA without a user setting, use a darker tint.

### Browser support

- `backdrop-filter` works in all current browsers. Without it, the surfaces stay translucent and lose only the blur.
- `prefers-reduced-transparency` works in Chrome and Edge 118 and up. Safari does not support it, and Firefox has it off by default. In those browsers, only `prefers-contrast: more` makes the surfaces solid.
- The slider thumb bends the track only in Chromium.

---

## High-Contrast Mode

matix/ui's color tokens handle Windows High Contrast Mode automatically via the `forced-colors: active` media query. Every token maps to a semantic system color:

| Token category                                | System color used |
| --------------------------------------------- | ----------------- |
| Backgrounds                                   | `Canvas`          |
| Text / foregrounds                            | `CanvasText`      |
| Muted text                                    | `CanvasText`      |
| Focus rings / primary                         | `Highlight`       |
| Primary text                                  | `HighlightText`   |
| Borders                                       | `CanvasText`      |
| Semantic: destructive, success, warning, info | `LinkText`        |

When a user has forced colors enabled, the browser forces all CSS properties that use these system colors to the user's chosen high-contrast palette — no additional configuration required. matix/ui components will be readable and usable in all Windows High Contrast themes out of the box.

If you create a custom theme with `createTheme()`, include the `forced-colors` overrides:

```tsx
// brand-theme.stylex.ts — with forced-colors support
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matixui/tokens/colors.stylex';

const DARK = '@media (prefers-color-scheme: dark)';
const HC = '@media (forced-colors: active)';

export const brandTheme = stylex.createTheme(colors, {
  primary:      { default: '#6366f1', [HC]: 'Highlight'     },
  onPrimary:    { default: '#ffffff', [HC]: 'HighlightText'  },
  primaryHover: { default: '#4f46e5', [HC]: 'Highlight'      },
  borderFocus:  { default: '#6366f1', [HC]: 'Highlight'      },
  bgSubtle:     { default: '#f5f3ff', [DARK]: '#1e1b4b', [HC]: 'Canvas' },
  bgMuted:      { default: '#ede9fe', [DARK]: '#312e81', [HC]: 'Canvas' },
});
```

Without the `forced-colors` overrides, high-contrast mode still works (the browser overrides any non-system color), but including explicit mappings ensures your theme is intentional rather than letting the browser guess.

### More contrast without forced colors

The macOS and iOS “Increase contrast” setting sets `prefers-contrast: more`, but it does not turn on forced colors. These users see your normal theme. To give them more contrast, apply the high-contrast theme when the query matches. The theme is light-only and targets 7:1 for text.

```tsx
import { useSyncExternalStore } from 'react';
import * as stylex from '@stylexjs/stylex';
import { highContrastTokens } from '@matixui/tokens/themes/high-contrast';

const query = '(prefers-contrast: more) and (not (forced-colors: active))';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

export function ContrastRoot({ children }: { children: React.ReactNode }) {
  const more = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
  return <div {...stylex.props(...(more ? highContrastTokens : []))}>{children}</div>;
}
```

---

## Important Constraints

- **The StyleX compiler must process each `createTheme()` call.** It reads the theme at build time, so the values must be static. Keep themes in `.stylex.ts` files, so that they are easy to find. StyleX requires that extension only for `defineVars()` and `defineConsts()`.
- **Import paths must be exact across package boundaries.** StyleX's static analysis is strict. Import each token group from its own entry point, such as `@matixui/tokens/colors.stylex`. With an import from `@matixui/tokens`, `createTheme()` fails with “Only static values are allowed inside of a createTheme() call”.
- **Only `defineVars` tokens are themeable.** Seeds, colors, surface, spacing, radii, typography, shadows, and charts are `defineVars`. Motion and z-index use `defineConsts` and are inlined at compile time. You cannot override them with `createTheme()`.

---

## Summary

| Use case                   | Solution                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------ |
| Follow OS dark mode        | Nothing — works automatically                                                        |
| Custom brand colors        | `stylex.createTheme(colors, { primary: '...' })`                                     |
| Manual dark mode toggle    | `@matixui/tokens/appearance.css`, then `class="dark"` or `class="light"` on `<html>` |
| Scoped theme (one section) | Apply theme to a wrapper element, not the root                                       |
| Liquid Glass               | The theme, plus a backdrop and a veil in the root layout                             |
| High-contrast mode         | Automatic via `forced-colors` token values                                           |
