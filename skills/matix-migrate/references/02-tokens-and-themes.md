# Phase 3: tokens and theme

The answer to Question 1 decides this phase.

| Answer                | What you build                                                       |
| --------------------- | -------------------------------------------------------------------- |
| Keep the current look | A custom theme from the old tokens (Path A)                          |
| Adopt a matix theme   | The bundled theme, plus optional seeds, radius, density (Path B)     |
| Configure             | Swiss with the user's seeds, radius, density, dark strategy (Path C) |

Read `00-matix-api.md` § Tokens first.

## How matix theming works

- Every themeable token is a `stylex.defineVars` CSS variable. `stylex.createTheme(group,
  overrides)` produces a class that redefines those variables on an element and its
  subtree. Unlisted tokens keep their defaults.
- A color family derives from one **seed**. Set `seeds.primary` and `colors.primary`,
  `primaryHover`, `primaryActive`, `onPrimary` follow. Pin a derived token only when the
  old design has a value the derivation does not produce.
- Light and dark values live in one token: `{ default: '#fff', [DARK]: '#000' }`. Dark
  follows `prefers-color-scheme` unless you force it (see § Dark mode).
- `motion` and `zIndex` are constants. They cannot be themed. Note any old motion or
  z-index values as "not carried over" in `MIGRATION.md`.
- Material themes also set `--mtx-*` hooks in plain CSS scoped to `[data-theme='id']`.
  A custom theme may use the same mechanism for button, field, switch, slider, and
  progress details.
- `createTheme` calls must sit in a `*.stylex.ts` file, and the token group must be
  imported from its exact path (`@matixui/tokens/colors.stylex`), not a barrel.

## Path A — keep the current look

### A1. Extract the old tokens

Find the values in the old system (the `from-<system>.md` guide says where). Fill this
worksheet in `MIGRATION.md`. Capture light and dark when the old system has both.

| Concept                                   | Old value (light / dark) | Source file |
| ----------------------------------------- | ------------------------ | ----------- |
| Page background                           |                          |             |
| Raised surface (card, popup)              |                          |             |
| Subtle background (hover rows)            |                          |             |
| Muted background (chips, code)            |                          |             |
| Text primary                              |                          |             |
| Text secondary                            |                          |             |
| Text disabled / placeholder               |                          |             |
| Brand / primary                           |                          |             |
| Text on primary                           |                          |             |
| Primary hover / active                    |                          |             |
| Secondary button colors                   |                          |             |
| Danger / error                            |                          |             |
| Success, warning, info                    |                          |             |
| Border default / subtle / strong          |                          |             |
| Focus ring                                |                          |             |
| Modal backdrop                            |                          |             |
| Radius: control / card / dialog / pill    |                          |             |
| Font family: body / mono                  |                          |             |
| Font size: body, small, caption, headings |                          |             |
| Font weights                              |                          |             |
| Shadows: small … large                    |                          |             |
| Spacing base unit                         |                          |             |
| Chart palette                             |                          |             |

Get real values, not variable names. When the theme is a JS object, write a temporary
script that imports it and prints JSON. When it is CSS custom properties, read them from
the stylesheet or from `getComputedStyle(document.documentElement)` in the browser.

### A2. Map with the master table

| Concept                  | matix token(s)                                                         | Notes                                                                                                   |
| ------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Page background          | `colors.bgBase`                                                        |                                                                                                         |
| Raised surface           | `surface.bg` (+ `surface.borderColor`, `surface.shadow`)               | Card, Dialog, Popover, Menu, Toast, Drawer, Select popup                                                |
| Subtle background        | `colors.bgSubtle`, `surface.bgSubtle`                                  | hover rows, ghost hover                                                                                 |
| Muted background         | `colors.bgMuted`                                                       | chips, code, disabled fills                                                                             |
| Inverse                  | `colors.bgInverse`, `colors.fgInverse`                                 | tooltips, dark banners                                                                                  |
| Text primary             | `colors.fgBase`                                                        |                                                                                                         |
| Text secondary           | `colors.fgSubtle`                                                      |                                                                                                         |
| Text disabled            | `colors.fgMuted`                                                       |                                                                                                         |
| Brand / primary          | `seeds.primary`                                                        | pin `colors.primary`, `primaryHover`, `primaryActive`, `onPrimary` when the old ramp must match exactly |
| Secondary button         | `--mtx-btn-soft-bg`, `--mtx-btn-soft-color`, `--mtx-btn-soft-bg-hover` | maps the `soft` variant to the old secondary look                                                       |
| Danger                   | `seeds.destructive` (+ pins)                                           |                                                                                                         |
| Success / warning / info | `seeds.success`, `seeds.warning`, `seeds.info`                         | `*Bg` tints derive automatically                                                                        |
| Border default           | `colors.border`, `surface.borderColor`, `--mtx-field-border-color`     |                                                                                                         |
| Border subtle / strong   | `colors.borderSubtle`, `colors.borderStrong`                           |                                                                                                         |
| Focus ring               | `colors.borderFocus`, `shadows.ring`, `--mtx-field-ring`               |                                                                                                         |
| Backdrop                 | `colors.overlay`                                                       |                                                                                                         |
| Radius control           | `radii.md`                                                             | buttons, inputs, selects                                                                                |
| Radius small             | `radii.sm`                                                             | badges, checkboxes                                                                                      |
| Radius card              | `radii.lg`                                                             | cards, menus                                                                                            |
| Radius dialog            | `radii.xl`, `radii.2xl`                                                | dialogs, drawers, large surfaces                                                                        |
| Pill                     | `radii.full`                                                           |                                                                                                         |
| Font family              | `fontFamily.sans`, `fontFamily.mono`                                   | keep the old font loading as is                                                                         |
| Body size                | `fontSize.base` (14) — set to the old body size if it differs          | `fontSize.sm`/`xs` for helper text, `lg`…`5xl` for headings                                             |
| Weights                  | `fontWeight.*`                                                         |                                                                                                         |
| Line heights             | `lineHeight.*`                                                         |                                                                                                         |
| Shadows                  | `shadows.xs` … `shadows.xl`                                            | map the old scale by size, not by index                                                                 |
| Spacing                  | `spacing.*`                                                            | only override when the old base unit is not 4px (see MUI: 8px)                                          |
| Chart palette            | `charts.series1` … `series8`                                           |                                                                                                         |
| Motion, z-index          | not themeable                                                          | log the difference                                                                                      |

### A3. Write the theme file

`src/theme/matix-theme.stylex.ts` (or the app's tokens folder):

```ts
import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';
import { colors } from '@matixui/tokens/colors.stylex';
import { surface } from '@matixui/tokens/surface.stylex';
import { radii } from '@matixui/tokens/radii.stylex';
import { shadows } from '@matixui/tokens/shadows.stylex';
import { fontFamily, fontSize } from '@matixui/tokens/typography.stylex';
import { charts } from '@matixui/tokens/charts.stylex';

// [DARK] follows the OS. If the app switches dark mode with a class (next-themes),
// use CSS variables instead: see § Dark mode.
const DARK = '@media (prefers-color-scheme: dark)';
const HC = '@media (forced-colors: active)';

export const brandSeeds = stylex.createTheme(seeds, {
  primary: { default: '#2563eb', [DARK]: '#60a5fa' },
  destructive: { default: '#dc2626', [DARK]: '#f87171' },
  success: { default: '#16a34a', [DARK]: '#4ade80' },
  warning: { default: '#d97706', [DARK]: '#fbbf24' },
  info: { default: '#0284c7', [DARK]: '#38bdf8' },
});

export const brandColors = stylex.createTheme(colors, {
  bgBase: { default: '#ffffff', [DARK]: '#0b0f19', [HC]: 'Canvas' },
  bgSubtle: { default: '#f8fafc', [DARK]: '#111827', [HC]: 'Canvas' },
  bgMuted: { default: '#f1f5f9', [DARK]: '#1f2937', [HC]: 'Canvas' },
  fgBase: { default: '#0f172a', [DARK]: '#f8fafc', [HC]: 'CanvasText' },
  fgSubtle: { default: '#334155', [DARK]: '#cbd5e1', [HC]: 'CanvasText' },
  fgMuted: { default: '#64748b', [DARK]: '#94a3b8', [HC]: 'CanvasText' },
  border: { default: '#e2e8f0', [DARK]: '#1f2937', [HC]: 'CanvasText' },
  borderFocus: { default: '#2563eb', [DARK]: '#60a5fa', [HC]: 'Highlight' },
  // Pin only when the old design needs exact values:
  // onPrimary: '#ffffff',
  // primaryHover: { default: '#1d4ed8', [DARK]: '#3b82f6' },
});

export const brandSurface = stylex.createTheme(surface, {
  bg: { default: '#ffffff', [DARK]: '#111827' },
  borderColor: { default: '#e2e8f0', [DARK]: '#1f2937' },
});

export const brandRadii = stylex.createTheme(radii, {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '20px',
});

export const brandType = stylex.createTheme(fontFamily, {
  sans: '"Inter", system-ui, sans-serif',
});

export const brandSizes = stylex.createTheme(fontSize, {
  base: '16px', // only when the old body size is not 14px; keep the scale shape
});

export const brandShadows = stylex.createTheme(shadows, {
  sm: '0 1px 2px rgba(15, 23, 42, 0.08)',
  md: '0 4px 12px rgba(15, 23, 42, 0.10)',
  lg: '0 12px 32px rgba(15, 23, 42, 0.12)',
});

export const brandCharts = stylex.createTheme(charts, {
  series1: '#2563eb',
  series2: '#16a34a',
});

export const brandTheme = [
  brandSeeds,
  brandColors,
  brandSurface,
  brandRadii,
  brandType,
  brandSizes,
  brandShadows,
  brandCharts,
] as const;
```

Only include the groups the old design actually defines. A group you do not include
keeps matix defaults.

For button, field, switch, slider, and progress details that tokens cannot express
(a flat secondary button, a 2px input border, a gradient switch), add a small stylesheet
scoped to your own `data-theme` value and import it once:

```css
/* src/theme/matix-hooks.css */
[data-theme='brand'] {
  --mtx-btn-soft-bg: #f1f5f9;
  --mtx-btn-soft-bg-hover: #e2e8f0;
  --mtx-btn-soft-color: #0f172a;
  --mtx-field-border-width: 2px;
}
```

### A4. Apply the theme at the root

```tsx
// Next.js app/layout.tsx
import * as stylex from '@stylexjs/stylex';
import { brandTheme } from '@/theme/matix-theme.stylex';
import '@/theme/matix-hooks.css';

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="brand" {...stylex.props(...brandTheme)}>
      <body>{children}</body>
    </html>
  );
}
```

If `<html>` already has a `className` (for example the `next/font` variables), merge the
two. A second `className` from the spread replaces the first:

```tsx
const theme = stylex.props(...brandTheme);
<html lang="en" data-theme="brand" className={`${geist.variable} ${theme.className}`}>
```

The theme must go on `<html>`. It contains `seeds`, and the derived colors resolve once at `:root`. A seeds theme on `<body>` or a `<div>` changes the seed but not `primary`, `primaryHover`, or the Badge fill. Portalled overlays render in `<body>`, so a subtree theme does not reach them either.

Vite: in `main.tsx`, add the theme class to `<html>` before you render: `document.documentElement.classList.add(...stylex.props(...brandTheme).className.split(' '))`.

A subtree theme must override `colors`, `surface`, and so on, not `seeds`. For a subtree theme, pass `container` to `Dialog.Portal`, `Popover.Portal`, `Menu.Portal`, `Tooltip.Portal`, or `Drawer.Portal`. `Select` and `Toast` have no `container`: they use the page theme.

Partial scope: apply the full theme on `<html>` anyway; matix components outside the scope do not exist yet, and the old
system ignores these variables.

### A5. Verify

1. Contrast: `node <skill-dir>/scripts/contrast.mjs '#0f172a' '#ffffff'` for `fgBase` on
   `bgBase` (≥ 4.5), `fgMuted` on `bgBase` (≥ 4.5 for text), `onPrimary` on `primary`
   (≥ 4.5), `border` on `bgBase` (≥ 3). Fix values that fail and record the change.
2. Open the smoke page in light and dark. Compare with the old UI side by side.
3. Accept "close, not identical". matix does not reproduce ripples, dashed buttons, or
   another system's exact control heights. List each visible difference in
   `MIGRATION.md` and ask the user which ones matter.

## Path B — adopt a matix theme

### Swiss

Nothing to do: the base tokens are the Swiss theme. Optional seeds, radius, and
density as in Path C.

### Modern, Liquid Glass, Skeuomorphic, Claymorphic

```tsx
import '@matixui/tokens/themes/skeuomorphic.css';
import { skeuomorphicTokens } from '@matixui/tokens/themes/skeuomorphic.theme';
import * as stylex from '@stylexjs/stylex';

<html lang="en" data-theme="skeuomorphic" {...stylex.props(...skeuomorphicTokens)}>
```

Put it on `<html>`: the token tuple overrides `seeds`. Both halves are required: the stylesheet sets the `--mtx-*` hooks, the token tuple sets
the StyleX variables. Import the `.theme` module by its exact path. Liquid Glass also needs a
backdrop and a veil in the page: see the next section.

### Liquid Glass

Liquid Glass copies the macOS controls: capsule buttons and frosted surfaces. It is experimental. Use it for an app with a photo or a colorful background. On a plain page the glass has nothing to blur, so it looks flat and gray. For dense data or long text, use Swiss or Modern.

#### The backdrop and the veil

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

#### What must sit on a surface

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

#### Text directly on the page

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

#### Surfaces inside surfaces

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

#### Change the tint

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

#### Accessibility settings

The theme reads two media queries, and you need no code for the components:

| Setting                                | What changes                                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `prefers-reduced-transparency: reduce` | Surfaces and fields are solid, with no blur                                                                 |
| `prefers-contrast: more`               | The same, with visible borders, stronger muted text, and a darker primary, so white text has 4.5:1 contrast |

Your own layers must do the same. The `SOLID` query in the layout does this for the veil.

White text on the default macOS blue has about 3.5:1 to 4.2:1 contrast, below the 4.5:1 of WCAG AA. If your app must meet AA without a user setting, use a darker tint.

#### Browser support

- `backdrop-filter` works in all current browsers. Without it, the surfaces stay translucent and lose only the blur.
- `prefers-reduced-transparency` works in Chrome and Edge 118 and up. Safari does not support it, and Firefox has it off by default. In those browsers, only `prefers-contrast: more` makes the surfaces solid.
- The slider thumb bends the track only in Chromium.

## Path C — configure Swiss

Create `src/theme/matix-theme.stylex.ts` with only the groups the user asked for:

```ts
import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';
import { radii } from '@matixui/tokens/radii.stylex';

export const appSeeds = stylex.createTheme(seeds, { primary: '#7c3aed' });
export const appRadii = stylex.createTheme(radii, { md: '10px', lg: '14px', xl: '18px' });
export const appTheme = [appSeeds, appRadii] as const;
```

Density: `<MatixProvider density="compact">` from `@matixui/core` around the app, or spread
`densityCompact` from `@matixui/tokens/themes/density-compact` into the same
`stylex.props` call.

## Dark mode

Pick the strategy with the user (Question 1). Implement one of:

1. **Follow the OS** (default). Nothing to do; every token carries a `[DARK]` value.
2. **Manual toggle.** The old system usually has one (`class="dark"` from next-themes,
   MUI `mode`, Chakra color mode, Mantine `data-mantine-color-scheme`, Bootstrap
   `data-bs-theme`). Keep that state as the single signal. In this guide, **forceDark**
   and **forceLight** mean: the `dark` or `light` class on `<html>`, with the matix
   appearance stylesheet imported once.
3. **Both.** Follow the OS by default and let the toggle set `dark` or `light`. With
   neither class, matix follows the OS.

```ts
// app/layout.tsx (or main.tsx)
import '@matixui/components/globals.css';
import '@matixui/tokens/appearance.css';
```

The stylesheet pins every token that has a dark branch: all `seeds`, all `colors`,
`surface.bg` / `bgSubtle` / `borderColor`, all `shadows`, all `charts` series, and the
token half of the bundled themes. A script compiles it from the token sources, so it
cannot drift. `data-appearance="dark"` / `"light"` works the same as the class. The
`--mtx-*` hook stylesheets of the bundled material themes follow the same markers.

The marker must be on `<html>` before first paint, or the page flashes. Portalled
overlays (Dialog, Popover, Menu, Toast, Tooltip) render in `<body>` and follow it.

- **next-themes** (shadcn, HeroUI, Chakra v3): `<ThemeProvider attribute="class">`
  already sets `class="dark"` / `"light"` on `<html>` from an inline script. Import the
  stylesheet and you are done. You need no client wrapper and no `resolvedTheme`.
- **Another attribute or class** (`data-bs-theme`, `data-mantine-color-scheme`,
  `.bp5-dark`): add `dark` / `light` next to it in the same inline script or toggle
  handler that sets the old marker.
- **State only** (MUI `mode`, Ant `darkAlgorithm`): write the class from the same state,
  and restore it from storage in an inline `<head>` script:

```tsx
const appearanceScript = `try {
  var a = localStorage.getItem('appearance');
  if (a === 'dark' || a === 'light') document.documentElement.classList.add(a);
} catch (e) {}`;

<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: appearanceScript }} />
  </head>
```

**Your own theme under a manual toggle.** A `[DARK]` branch in your own `createTheme`
follows the OS, not the class. So for a manual toggle, write the Path A theme without
`[DARK]` branches. Point each appearance-dependent value at an app CSS variable, and set
that variable per appearance in plain CSS:

```ts
// src/theme/matix-theme.stylex.ts
export const brandSeeds = stylex.createTheme(seeds, { primary: 'var(--brand-primary)' });
export const brandColors = stylex.createTheme(colors, { bgBase: 'var(--brand-bg)' });
```

```css
/* src/theme/brand.css */
:root,
.light {
  --brand-primary: #2563eb;
  --brand-bg: #ffffff;
}
.dark {
  --brand-primary: #60a5fa;
  --brand-bg: #0b0f19;
}
@media (prefers-color-scheme: dark) {
  :root:not(.light) {
    --brand-primary: #60a5fa;
    --brand-bg: #0b0f19;
  }
}
```

Tokens that your theme does not set come from the appearance stylesheet. Do not copy
matix's own dark values into the theme.

## Record the result

Add to `MIGRATION.md`:

- The worksheet (A1) and the mapping table (A2) with the final values.
- The theme file path and where it is applied.
- The dark mode strategy and its signal.
- Differences the user accepted.
