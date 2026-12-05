# matix/ui

A modern React component library built on [Base UI](https://base-ui.com) and [StyleX](https://stylexjs.com). Zero runtime CSS, fully typed, accessible by default.

Docs: [matixui.com](https://matixui.com)

## Packages

| Package               | Description                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `@matixui/tokens`     | Design tokens via StyleX `defineVars` — colors, spacing, radii, typography, motion, shadows, z-index |
| `@matixui/core`       | Shared utilities — `sx()` style helper, animation keyframes, `MatixProvider`, hooks                  |
| `@matixui/components` | 45 styled components built on Base UI headless primitives                                            |
| `@matixui/charts`     | Accessible, zero-dependency SVG charts with StyleX theming                                           |
| `matixui` (CLI)       | Copies component source into your project, like shadcn (`npx matixui add button`)                    |

## Components

**Foundation** — Avatar, Badge, Button, IconButton, Separator, Skeleton, Spinner, Toggle, VisuallyHidden

**Forms** — Calendar, Checkbox, Combobox, DatePicker, DateRangePicker, Field, Fieldset, Form, Input, NumberField, RadioGroup, Select, Slider, Switch, Textarea

**Overlays** — AlertDialog, Dialog, Drawer, Menu, Popover, Tooltip

**Navigation** — Accordion, Breadcrumb, Collapsible, NavigationMenu, Pagination, ScrollArea, Tabs

**Feedback** — AlertBanner, Progress, Toast

**Display** — Card, Code, DataTable, Kbd, Table

**Charts** (`@matixui/charts`) — AreaChart, BarChart, FunnelChart, LineChart, PieChart, RadarChart, RadialBarChart, Sankey, Sparkline, Treemap

## Getting started

### Prerequisites

- [Bun](https://bun.sh) >= 1.2
- Node.js >= 18

### Install

```bash
bun install
```

### Development

```bash
turbo dev
```

This starts the docs site at `http://localhost:3000` with hot reload. If port 3000 is
busy, Next.js takes the next free port and prints the URL it chose.

### Build

```bash
turbo build
```

### Test

```bash
turbo test
```

### Benchmarks

Every component has a `.bench.tsx` file (Vitest bench, SSR render timing). CI enforces a **regression ratchet**: a pull request fails the Benchmarks check only when a benchmark's slowdown relative to the merge-base with `master` clears **all four** of these gates:

1. **Practical effect** — mean regressed by more than **10%**
2. **Absolute floor** — mean delta is at least **0.02ms** (filters timer jitter on the fastest benches)
3. **Statistical significance** — the 2×-scaled 95% confidence intervals of the two means don't overlap
4. **Median corroboration** — the _median_ also regressed by more than 10% (a GC-burst noise spike inflates the mean but leaves the median flat; a real slowdown moves every sample)

Sub-millisecond SSR benchmarks are noisy enough that the mean alone can swing 30%+ between two runs of identical code — the significance and median gates are what keep that from flaking CI while still catching tight, consistent regressions. The math, calibration data, and reasoning live in the comment header of `scripts/check-bench-regression.mjs`.

**Suite-wide drift normalization.** The runner itself can degrade _between_ the two passes (thermal throttling, noisy neighbor) — we've seen a docs-only PR where the entire suite drifted +10–30% on the head pass. The checker estimates drift as the suite-median relative delta across all compared benchmarks (robust: more than half the ~79 benches must move to shift it) and evaluates the gates on drift-adjusted deltas (`head / (1 + drift)`). This also stops a runner _speedup_ from masking a real regression. Normalization only activates with ≥6 compared benchmarks.

Because a PR that genuinely slows _everything_ (a tokens/core hot path) looks exactly like runner drift from one job's data, drift is not normalized away silently past a limit: if the suite-median drift exceeds **10%** on both the mean and median estimates, the check fails with a distinct `[GLOBAL DRIFT]` error. If it was runner noise, re-run the job (a rerun lands on a calmer runner); if the slowdown is real, fix it or justify it with the `bench-regression-ok` label. The 10% limit matches the per-bench practical threshold — a suite-wide slowdown below that is one the ratchet already tolerates per-bench — and identical-code calibration runs kept suite-median drift within a few percent.

The comparison runs base and head on the _same_ CI runner, back-to-back, rather than against a committed baseline — runner speed varies too much between separate CI runs for an absolute-time baseline to be a fair comparison. CI also runs a **discarded warmup pass** before benching head, so head (benched first) isn't measured on a colder runner than base.

To check locally:

```bash
bunx vitest bench --run                                # warmup (discard)
bunx vitest bench --run --outputJson bench-head.json
git checkout <merge-base-sha>
bunx vitest bench --run --outputJson bench-base.json
git checkout -
bun run bench:check bench-base.json bench-head.json
```

To intentionally land a regression (e.g. trading render time for a correctness fix), add the `bench-regression-ok` label to the PR — the CI check will print the regression but pass.

### Lint & format

```bash
oxlint .
oxfmt --check .
```

### Type check

```bash
turbo typecheck
```

### Deploy the docs

The docs site is a static export, served by the Cloudflare Worker `matix-docs` at
[matixui.com](https://matixui.com). The config is `apps/web/wrangler.jsonc`.

```bash
cd apps/web
bun run deploy
```

`bun run start` serves the last export on `http://localhost:8787`, as the Worker does.

## Usage

Install the packages you need:

```bash
bun add @matixui/components @matixui/tokens @base-ui/react @stylexjs/stylex
```

Import the precompiled styles once from your application entry point:

```tsx
import '@matixui/components/globals.css';
```

Import components individually (tree-shakeable):

```tsx
import { Button } from '@matixui/components/button';
import { Card } from '@matixui/components/card';
import { Input } from '@matixui/components/input';

export function LoginCard() {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Sign in</Card.Title>
      </Card.Header>
      <Card.Body>
        <Input placeholder="Email" />
        <Button variant="solid">Continue</Button>
      </Card.Body>
    </Card>
  );
}
```

Charts are distributed separately and have their own compiled stylesheet:

```bash
bun add @matixui/charts @stylexjs/stylex
```

```tsx
import '@matixui/charts/globals.css';
import { LineChart } from '@matixui/charts/line-chart';
```

## Migrate to matix

Moving from shadcn/ui, Material UI, Ant Design, Chakra, Mantine, Radix Themes, HeroUI,
Bootstrap, Tailwind, Emotion, or styled-components? The `matix-migrate` agent skill in
[`skills/`](skills/) does the work: it detects the current system, asks whether to keep the
look or adopt a matix theme and how much to migrate, sets up StyleX, maps tokens, converts
components one by one, and reports the bundle before and after.

```bash
npx skills add rauschermate/matix-ui --skill matix-migrate
```

Then tell your agent "Migrate this app to matix/ui". The docs page **Getting Started →
Migrate to matix** has copy-and-paste prompts per source system.

## Theming

All visual tokens are defined with StyleX `defineVars` and can be overridden with `stylex.createTheme()`.

Each color family derives from a single seed, so recoloring one means overriding one value. Hover, active, the tinted `soft` background and the text that sits on the fill all follow, as `color-mix()` the browser evaluates at paint time:

```ts
import * as stylex from '@stylexjs/stylex';
import { seeds } from '@matixui/tokens/seeds.stylex';

const blueTheme = stylex.createTheme(seeds, {
  primary: '#2563eb',
});
```

Pin a derived token when a design needs a specific value instead of the derived one:

```ts
import { colors } from '@matixui/tokens/colors.stylex';

const pinned = stylex.createTheme(colors, {
  primaryHover: '#1d4ed8',
  primaryActive: '#1e40af',
  onPrimary: '#ffffff',
});
```

Derived color tokens need `color-mix()` and relative color syntax: Chrome 119, Safari 16.4, Firefox 128 and up. The six tokens that use relative color syntax carry an `@supports` fallback, so older browsers get the stock ramp rather than a broken one. See [browser support](docs/browser-support.md).

### Styling contract

Visual customization is intentionally StyleX-only. Use documented component props,
matix themes, custom `stylex.createTheme()` themes, or the typed `sx` prop. Components
do not expose root `className`, stable internal selectors, or a parallel Tailwind/CSS
Modules override surface. See the [styling contract](docs/styling-contract.md) for the
supported boundaries and tradeoffs.

Token categories: `seeds`, `colors`, `spacing`, `radii`, `typography`, `motion`, `shadows`, `z-index`, `surface`, `charts`.

`motion`, `z-index` and `hooks` are compile-time constants. The published package ships their string values, so use them at runtime or in theme CSS, not inside your own `stylex.create()`.

Use the interactive [Customize](https://matixui.com/customize) page in the docs to
preview matix themes and token changes.

### Experimental themes

The Liquid Glass, Skeuomorphic and Claymorphic themes are not ready yet. A feature
flag keeps these three experimental themes out of production. The docs site offers
all five themes in development and only Swiss and Modern in a production build. The
theme picker hides itself when one theme remains.

To show the experimental themes in a production build, set the environment variable
before `turbo build`:

```bash
NEXT_PUBLIC_MATIX_EXPERIMENTAL_THEMES=1
```

Next.js inlines the value at build time, so a bundle keeps the setting it was built
with.

The flag lives in `apps/web/src/lib/feature-flags.ts` and controls the docs site
only. `@matixui/tokens` still exports every theme.

## Architecture

```
@matixui/tokens        Design tokens (defineVars)
    |
@matixui/core          sx() helper, animations, MatixProvider
    |
@matixui/components    Styled components (Base UI + StyleX)
   / \
@matixui/charts     matix (CLI)
```

- **StyleX only** — no runtime CSS-in-JS, no Tailwind, no CSS modules
- **Base UI headless** — accessibility and behavior from `@base-ui/react`, styling from StyleX
- **Per-component entry points** — `@matixui/components/button`, not barrel imports
- **Server components** where possible — Badge, Card, Separator, Skeleton, Kbd, Code require no client JS
- **< 5KB gzipped** per component budget

## Project structure

```
apps/
  web/              Next.js 16 docs site
packages/
  tokens/           StyleX design tokens
  core/             Shared utilities and hooks
  components/       UI components
  charts/           Chart components
  cli/              CLI tool
```
