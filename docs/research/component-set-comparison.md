# Component Set Comparison

**Created:** 2026-04-24
**Ticket:** [MATIX-73](https://linear.app/matixui/issue/MATIX-73)

Compares matix/ui's current component set against popular React component libraries to surface gaps worth filling (or deliberately declining).

## matix/ui today (42 components)

`accordion`, `alert-banner`, `alert-dialog`, `avatar`, `badge`, `breadcrumb`, `button`, `calendar`, `card`, `checkbox`, `code`, `collapsible`, `combobox`, `data-table`, `date-picker`, `dialog`, `drawer`, `field`, `form`, `input`, `kbd`, `menu`, `navigation-menu`, `number-field`, `pagination`, `popover`, `progress`, `radio-group`, `scroll-area`, `select`, `separator`, `skeleton`, `slider`, `spinner`, `switch`, `table`, `tabs`, `textarea`, `toast`, `toggle`, `tooltip`, `visually-hidden`

Comfortable coverage of inputs, overlays, navigation, and display primitives. Strong on form controls (field, form, input, combobox, select, number-field, date-picker, calendar).

## Reference libraries

| Library               | Role                                  | Notes                                            |
| --------------------- | ------------------------------------- | ------------------------------------------------ |
| **Base UI**           | Our headless layer                    | Any primitive exposed here is a free add for us. |
| **Radix**             | Headless alternative                  | Broadly overlapping with Base UI.                |
| **shadcn/ui**         | "Copy-paste" taste / breadth baseline | Dictates what an app dev expects in 2026.        |
| **Material UI (MUI)** | Enterprise breadth                    | Rich patterns; much we explicitly _don't_ want.  |

---

## Gap analysis

### Tier 1 — Recommend adding

High-value, well-scoped, low ambiguity. Each has a Base UI primitive (or trivial implementation), so cost is small and the performance story is unchanged.

| Component                            | Base UI?                                      | Rationale                                                                                                                                                               |
| ------------------------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **context-menu**                     | Yes (`Menu` with `trigger="contextmenu"`)     | Right-click interactions are a baseline expectation. Covered by Base UI's Menu primitive — we can likely ship as a variant/preset of our existing `menu`.               |
| **menubar**                          | Yes                                           | Desktop-app patterns (editors, dashboards). Builds on `menu`.                                                                                                           |
| **toggle-group**                     | Yes                                           | We have `toggle` + `tabs` (pill) but a proper exclusive/multiple toggle group is the canonical pattern for filter bars and editor toolbars.                             |
| **toolbar**                          | Yes                                           | Keyboard-navigable container for grouped actions. Low LOC, high payoff for docs/editor UIs.                                                                             |
| **hover-card** (a.k.a. preview-card) | Yes (`preview-card`)                          | Link-preview pattern (GitHub, Linear). Base UI already ships it.                                                                                                        |
| **command / command-palette**        | No (would need combobox + dialog composition) | The ⌘K pattern is effectively table stakes in 2026. Our `combobox` + `dialog` stack can compose it; we'd expose a thin `Command` wrapper and keyboard shortcuts preset. |
| **aspect-ratio**                     | No (pure CSS)                                 | Tiny — single `aspect-ratio` wrapper. Drastically simplifies image/video embeds.                                                                                        |
| **label**                            | No (native `<label>`)                         | We have `field` which wraps this, but a standalone `<Label>` with consistent typography tokens is useful for non-field cases.                                           |

### Tier 2 — Evaluate before adding

Valuable but opinionated; worth discussion before committing scope.

| Component              | Rationale                                                                         | Consideration                                                                                                                                            |
| ---------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **sidebar**            | Every dashboard needs one. shadcn's sidebar is one of its most-cloned components. | Risk: it sprawls (collapsible nav, rail, sub-nav, responsive drawer). Could start with a minimal layout primitive rather than a full-featured component. |
| **sheet**              | shadcn name for slide-in panel.                                                   | We already ship `drawer` — verify the API covers left/right/top/bottom placements and we're done. If so, it's not a gap.                                 |
| **stepper**            | Common in onboarding/checkout flows.                                              | Could be a variant of `progress` + composition rather than a new component.                                                                              |
| **input-otp**          | Rising pattern (MFA, passkeys).                                                   | Small scope, but requires thoughtful a11y and paste handling.                                                                                            |
| **checkbox-group**     | Base UI exposes it. Currently consumers compose manually.                         | Low effort; consider bundling with `checkbox`.                                                                                                           |
| **meter**              | Base UI exposes it. Semantic gauge distinct from progress.                        | Small, niche. Add only when someone asks.                                                                                                                |
| **chip / filter-chip** | Base UI has `filter-chip`; MUI has `chip`.                                        | Overlap with `badge` + `toggle`. Revisit once we see real use cases.                                                                                     |

### Tier 3 — Decline (for now)

These violate principles or are outside our scope.

| Component                         | Reason                                                                                                                                                    |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **carousel**                      | Animation/gesture-heavy. Accessibility is notoriously hard. Outside the "primitives" scope — should live in a separate `@matix/patterns` package if ever. |
| **typography** (shadcn-style)     | We don't ship a typography scale component; tokens are the contract.                                                                                      |
| **resizable**                     | Niche, large surface area (split panes, nested resize). Doesn't pay its weight at v0.1.                                                                   |
| **fab / speed-dial**              | Material-specific idiom. Composable from `button` + `popover` when needed.                                                                                |
| **rating / tree-view / timeline** | Domain components. Belong in an application layer, not a primitives library.                                                                              |
| **aspect-ratio as priority**      | Already in Tier 1, but specifically _not_ urgent — just cheap.                                                                                            |

---

## Cross-cuts worth noting

1. **`menu` vs `dropdown-menu` vs `context-menu`**: all three are the same Base UI primitive with different triggers. Rather than three components, consider exposing `menu` with `trigger` presets (`click`, `hover`, `contextmenu`). This keeps the API surface small (design principle 3.7) while covering three canonical patterns.

2. **`drawer` vs `sheet`**: confirm the existing `drawer` supports left/right/top/bottom and a non-modal variant. If yes, we don't need `sheet` — it's the same component under a different name.

3. **`combobox` is our `autocomplete`**: matix's `combobox` subsumes MUI's `autocomplete`. No gap.

4. **Charts**: `@matix/charts` is a separate custom React/SVG package (the evaluated
   uPlot plan was dropped) — outside the scope of this comparison, but worth noting
   that shadcn's "chart" component is not a peer of our other primitives; it is an
   application-layer shim over Recharts.

---

## Recommended next actions

1. **Add in v0.2**: `context-menu` (Menu preset), `menubar`, `toggle-group`, `toolbar`, `hover-card`, `command`, `aspect-ratio`, `label`.
2. **Audit `drawer` API** against `sheet` use cases — either close the doc gap (show left/right/top/bottom examples) or bring the API up to parity.
3. **Decision needed on `sidebar`**: either scope a minimal version (nav + rail only) or explicitly decline.
4. **Revisit Tier 2 quarterly** — don't build speculatively, but keep the list warm.

All additions must still honor the bundle budget (<5KB gzipped per component) and the design rules in §3 of the engineering design doc.
