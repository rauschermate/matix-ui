# matix/ui

A modern React component library built on [Base UI](https://base-ui.com) and [StyleX](https://stylexjs.com). Zero runtime CSS, fully typed, accessible by default.

## Packages

| Package             | Description                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| `@matix/tokens`     | Design tokens via StyleX `defineVars` — colors, spacing, radii, typography, motion, shadows, z-index |
| `@matix/core`       | Shared utilities — `sx()` style helper, animation keyframes, `MatixProvider`, hooks                  |
| `@matix/components` | 35+ styled components built on Base UI headless primitives                                           |
| `@matix/charts`     | Chart components powered by uPlot with StyleX theming                                                |
| `@matix/cli`        | CLI for scaffolding and adding components                                                            |

## Components

**Foundation** — Avatar, Badge, Button, Separator, Skeleton, Spinner, Toggle, VisuallyHidden

**Form** — Checkbox, Combobox, Field, Form, Input, NumberField, RadioGroup, Select, Slider, Switch, Textarea

**Overlay** — AlertDialog, Dialog, Menu, Popover, Tooltip

**Layout** — Accordion, Collapsible, ScrollArea, Tabs

**Feedback** — AlertBanner, Progress, Toast

**Data** — Card, Code, DataTable, Kbd, Table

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

This starts the docs site at `http://localhost:3001` with hot reload.

### Build

```bash
turbo build
```

### Test

```bash
turbo test
```

### Benchmarks

Every component has a `.bench.tsx` file (Vitest bench, SSR render timing). CI enforces a **regression ratchet**: a pull request may not slow down a benchmark's mean time by more than **10%** relative to the merge-base with `master`, unless the delta is smaller than a noise floor of **0.02ms** (sub-millisecond benchmarks have enough sampling jitter that a >10% relative swing can happen with no real change — see the comment header in `scripts/check-bench-regression.mjs` for the reasoning).

The comparison runs base and head on the _same_ CI runner, back-to-back, rather than against a committed baseline — runner speed varies too much between separate CI runs for an absolute-time baseline to be a fair comparison.

To check locally:

```bash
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

## Usage

Install the packages you need:

```bash
bun add @matix/components @matix/tokens @stylexjs/stylex
```

Import components individually (tree-shakeable):

```tsx
import { Button } from '@matix/components/button';
import { Card } from '@matix/components/card';
import { Input } from '@matix/components/input';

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

## Theming

All visual tokens are defined with StyleX `defineVars` and can be overridden with `stylex.createTheme()`:

```ts
import * as stylex from '@stylexjs/stylex';
import { colors } from '@matix/tokens/colors.stylex';

const blueTheme = stylex.createTheme(colors, {
  accent: '#2563eb',
  accentFg: '#ffffff',
  accentHover: '#1d4ed8',
  accentActive: '#1e40af',
});
```

Token categories: `colors`, `spacing`, `radii`, `typography`, `motion`, `shadows`, `z-index`.

Use the interactive [Customize](http://localhost:3001/customize) page in the docs to preview theme changes live and copy the resulting CSS variables.

## Architecture

```
@matix/tokens        Design tokens (defineVars)
    |
@matix/core          sx() helper, animations, MatixProvider
    |
@matix/components    Styled components (Base UI + StyleX)
   / \
@matix/charts     @matix/cli
```

- **StyleX only** — no runtime CSS-in-JS, no Tailwind, no CSS modules
- **Base UI headless** — accessibility and behavior from `@base-ui-components/react`, styling from StyleX
- **Per-component entry points** — `@matix/components/button`, not barrel imports
- **Server components** where possible — Badge, Card, Separator, Skeleton, Kbd, Code require no client JS
- **< 5KB gzipped** per component budget

## Project structure

```
apps/
  web/              Next.js 16 docs site
  registry/         Component registry
packages/
  tokens/           StyleX design tokens
  core/             Shared utilities and hooks
  components/       UI components
  charts/           Chart components
  cli/              CLI tool
```
