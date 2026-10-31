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
  imported from its exact path (`@matix/tokens/colors.stylex`), not a barrel.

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
import { seeds } from '@matix/tokens/seeds.stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { surface } from '@matix/tokens/surface.stylex';
import { radii } from '@matix/tokens/radii.stylex';
import { shadows } from '@matix/tokens/shadows.stylex';
import { fontFamily, fontSize } from '@matix/tokens/typography.stylex';
import { charts } from '@matix/tokens/charts.stylex';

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
  fgMuted: { default: '#64748b', [DARK]: '#94a3b8', [HC]: 'GrayText' },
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
    <html lang="en">
      <body data-theme="brand" {...stylex.props(...brandTheme)}>
        {children}
      </body>
    </html>
  );
}
```

Vite: spread it on the root `<div>` in `main.tsx` / `App.tsx`. Partial scope: apply it on
the app root anyway; matix components outside the scope do not exist yet, and the old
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
import '@matix/tokens/themes/skeuomorphic.css';
import { skeuomorphicTokens } from '@matix/tokens/themes/skeuomorphic.theme';
import * as stylex from '@stylexjs/stylex';

<body data-theme="skeuomorphic" {...stylex.props(...skeuomorphicTokens)}>
```

Both halves are required: the stylesheet sets the `--mtx-*` hooks, the token tuple sets
the StyleX variables. Import the `.theme` module by its exact path. Liquid Glass needs
`backdrop-filter`; it degrades to a flat surface where that is missing.

## Path C — configure Swiss

Create `src/theme/matix-theme.stylex.ts` with only the groups the user asked for:

```ts
import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matix/tokens/seeds.stylex';
import { radii } from '@matix/tokens/radii.stylex';

export const appSeeds = stylex.createTheme(seeds, { primary: '#7c3aed' });
export const appRadii = stylex.createTheme(radii, { md: '10px', lg: '14px', xl: '18px' });
export const appTheme = [appSeeds, appRadii] as const;
```

Density: `<MatixProvider density="compact">` from `@matix/core` around the app, or spread
`densityCompact` from `@matix/tokens/themes/density-compact` into the same
`stylex.props` call.

## Dark mode

Pick the strategy with the user (Question 1). Implement one of:

1. **Follow the OS** (default). Nothing to do; every token carries a `[DARK]` value.
2. **Manual toggle.** The old system usually has one (`class="dark"` from next-themes,
   MUI `mode`, Chakra color mode, Mantine `data-mantine-color-scheme`, Bootstrap
   `data-bs-theme`). Keep that state as the single signal and apply a forcing theme when
   it says dark:

```ts
// src/theme/appearance.stylex.ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';
import { seeds } from '@matix/tokens/seeds.stylex';
import { surface } from '@matix/tokens/surface.stylex';

// Every value here is the DARK value, applied regardless of the OS setting.
export const forceDarkSeeds = stylex.createTheme(seeds, {
  primary: '#fafafa',
  destructive: '#f87171',
  success: '#4ade80',
  warning: '#fbbf24',
  info: '#60a5fa',
});
export const forceDarkColors = stylex.createTheme(colors, {
  bgBase: '#09090b',
  bgSubtle: '#18181b',
  bgMuted: '#27272a',
  bgInverse: '#fafafa',
  fgBase: '#fafafa',
  fgSubtle: '#d4d4d8',
  fgMuted: '#a1a1aa',
  fgInverse: '#09090b',
  border: '#27272a',
  borderSubtle: '#18181b',
  borderStrong: '#52525b',
  borderFocus: '#fafafa',
  overlay: 'rgba(0,0,0,0.75)',
});
export const forceDarkSurface = stylex.createTheme(surface, {
  bg: '#09090b',
  bgSubtle: '#18181b',
  borderColor: '#27272a',
});
export const forceDark = [forceDarkSeeds, forceDarkColors, forceDarkSurface] as const;
// Build forceLight the same way with the light values when the OS may be dark
// but the user picked light.
```

```tsx
<body {...stylex.props(...brandTheme, isDark && forceDark, isLight && forceLight)}>
```

Read `isDark` from the existing toggle (for example `useTheme().resolvedTheme` from
next-themes). The root must be a client component for that, or set a `data-*`
attribute in an inline script before hydration and read it in a client wrapper, the
way the matix docs site does. 3. **Both.** Follow the OS by default and let the toggle override with `forceDark` /
`forceLight`.

Use the same dark values in the forcing theme as in the `[DARK]` branch of the main
theme. Generate one from the other to avoid drift.

## Record the result

Add to `MIGRATION.md`:

- The worksheet (A1) and the mapping table (A2) with the final values.
- The theme file path and where it is applied.
- The dark mode strategy and its signal.
- Differences the user accepted.
