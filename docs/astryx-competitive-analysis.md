# matix-ui vs. Astryx — Competitive Analysis & Action Plan

> Context: On 2026-06-28 Meta open-sourced **Astryx** (MIT), a React + StyleX design
> system with the same core thesis as matix-ui: themeable tokens, monorepo of
> `core`/`cli`/`charts`/`themes`, and "agent-ready" tooling. This document compares
> the two, identifies where matix leads and where it trails, and sets a prioritized
> action plan.
>
> _Authored: 2026-07-09. Second research pass folded in: 2026-07-15 (see
> "Second pass — what two more weeks of signal changed")._

---

## The honest strategic reality

Astryx is **the same product thesis as matix-ui**, built by Meta, with ~8 years of
maturity, ~3× the component count, a published npm pipeline, and an agent-native
CLI + MCP server. It's MIT-licensed with Meta's distribution behind it. The category
"themeable StyleX React component library, agent-ready" now has a well-funded default
occupant.

That is not a death sentence — but it means **matix cannot win on breadth, maturity,
or by racing Meta on agent-tooling as table stakes.** It has to win on the axes Astryx
deliberately left open. The good news: there are real ones, and matix is already ahead
on two of them (charts, performance discipline).

---

## Side-by-side

| Dimension             | matix-ui                                                                                           | Astryx                                                                                       | Edge                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Components            | 43 + 10 charts = 53                                                                                | 150+ (99 in `src`)                                                                           | **Astryx** (3×)                                                   |
| Maturity              | ~months, pre-publish                                                                               | 8 yrs, 13k apps                                                                              | **Astryx**                                                        |
| Authoring             | StyleX, zero-runtime                                                                               | StyleX                                                                                       | Tie (validates the bet)                                           |
| Consumer styling      | **StyleX-only, `sx` prop, no escape hatch**                                                        | className override w/ Tailwind / CSS / CSS-modules                                           | **Astryx**                                                        |
| Themes                | 4 _distinctive aesthetics_ (Liquid Glass, Neumorph, Claymorphic, Modern) + high-contrast + density | 7 _brand-neutral canvases_ (neutral, butter, chocolate, matcha, stone, gothic, y2k)          | **Different products**                                            |
| Charts                | 10 types, custom uPlot engine, animated, budget-enforced, production                               | "canary only," wrapper over a peer engine                                                    | **matix**                                                         |
| Bundle discipline     | <5KB/component, benchmark ratchet every PR, <60KB total                                            | No public evidence of hard budgets                                                           | **matix**                                                         |
| Agent tooling         | none (CLI is a `console.log` stub)                                                                 | CLI (`manifest`, `--dense`, `--json`, `doctor`, `swizzle`, codemods) + **MCP server**        | **Astryx**                                                        |
| npm publish           | **broken** (no globals.css in dist)                                                                | published, ships build plugins                                                               | **Astryx**                                                        |
| Headless base         | Base UI (`1.0.0-rc.0`) + TanStack — a11y outsourced to MUI team, but RC-version risk               | **zero runtime deps** (peerDeps only), 8 yrs in-house a11y                                   | **Philosophical split** (see second pass)                         |
| Accessibility         | Inherited from Base UI                                                                             | In-house, heavy investment (APG patterns, live regions, SR announcements, intl keyboard nav) | **Astryx** invests more; matix's answer is credible but inherited |
| Adoption (2026-07-15) | pre-publish                                                                                        | 9,059 stars, ~59.6k weekly npm downloads, 2.5 wks post-launch                                | **Astryx**                                                        |

---

## Where matix stands out (real, defensible)

1. **Distinctive aesthetics as a product.** Astryx explicitly sells a _neutral canvas
   so you apply your own brand_. matix themes are the opposite — Liquid Glass /
   Neumorph / Claymorphic are **opinionated looks with taste baked in**. That's a
   genuinely different offer: Astryx is infrastructure; matix can be _curated style_.
   Nobody reaches for Astryx to get a beautiful frosted-glass UI out of the box.
2. **Charts.** Ahead of Meta today. Their charts are canary wrappers; matix has a real
   animated engine with 10 types and per-chart budgets (chart-v2 animations just
   shipped).
3. **Performance rigor.** Zero-runtime discipline, hard <5KB budgets, statistical
   benchmark regression gates. Astryx is an enterprise system that almost certainly
   doesn't hold this line. "Tiny and fast" is a marketable niche.
4. **Not being Meta — for a specific segment.** The trust deficit is real and
   evidenced (top HN comment: _"Looks good but it's hard to trust Meta at this
   point"_; the launch thread got just 12 points / 2 comments), but it is **not
   slowing installs** (~60k weekly downloads at week 2.5). So this is not a moat —
   it's a wedge into the indie/craft-dev segment (shadcn's audience), which Astryx
   has demonstrably _not_ captured and which is matix's natural audience anyway.

## Where Astryx is a lot better

1. **Agent-readiness is now table stakes, and matix's is a stub.** MCP server + a CLI
   that emits a self-describing `manifest`, `--dense` token-efficient docs, typed
   `--json` envelopes, `doctor`, and codemods. This is their headline and it's
   genuinely excellent. matix's CLI prints "coming soon."
   **Second-pass nuance:** the MCP surface itself is _small_ — a hosted remote server
   (`astryx.atmeta.com/mcp`) exposing just two tools, `search(query)` and `get(name)`;
   the rest is generated context files. Parity on the MCP piece is a small,
   well-specified project once a component registry exists — not a moonshot.
2. **Coverage.** 150 vs 53. Command palette, data table, tree, resizable, chat,
   markdown, carousel, tokenizer, power search — whole categories matix lacks.
3. **They can actually be installed.** Published, with `@astryxdesign/build` plugins so
   consumers compile StyleX in their own app. matix's dist ships uncompiled StyleX with
   no globals.css → **matix is currently un-installable.**
4. **No styling lock-in.** Their bet: StyleX is an implementation detail, override with
   whatever you use. matix's "StyleX-only, no className" reads as a lock-in _against_
   where the market leader landed.
5. **Swizzle.** Eject full component source to own it (shadcn-style), backed by a real
   CLI.

---

## What to learn

- **StyleX as authoring layer is validated — StyleX as the consumer contract is not.**
  Meta itself refuses to force StyleX on consumers. matix's "no className escape hatch"
  is the single most questionable inherited decision now. Reconsider it.
- **Docs should be machine-first, not just human-first.** `--dense` / `--json` /
  manifest / `llms.txt`. Agents are a first-class consumer.
- **Ejectability lowers adoption risk.** Swizzle removes the "what if I outgrow it"
  objection cheaply.
- **"Guidance over enforcement."** Their softer, composable API vs matix's stricter
  conventions — worth auditing which matix rules are principled vs merely restrictive.
- **Ship docs inside the npm package.** `@astryxdesign/core` exports a `docs.mjs` —
  agents read component docs offline from `node_modules`, no scraping, no network.
  Cheap to replicate and high-leverage for agent workflows.
- **Template-first agent workflow.** Their generated agent docs teach a 3-step loop:
  `template --list` → `template <name> --skeleton` → `component <Name>`. Agents
  assemble _pages from templates_, then drill into components. matix's existing
  `blocks/` (nav shells, layouts) are the seed of this — they belong in the library +
  CLI story, not just the docs site.
- **The Tailwind bridge is an artifact, not an architecture.** Core exports
  `tailwind-theme.css` — tokens exposed as Tailwind utilities. matix's escape hatch
  (P2.6) can be a generated file, not a redesign.

## How to stand out (positioning)

Don't be "a smaller Astryx." Pick the wedge Meta structurally can't occupy:

> **matix = the beautiful, tiny, performance-obsessed component + chart library with
> distinctive built-in aesthetics.** Astryx is the beige enterprise canvas; matix is the
> one that already looks good and stays under budget.

Charts + motion + aesthetic themes is a lane where matix leads _today_. Lean all the
way in.

---

## Action plan

### P0 — existential, do first (nothing else matters until these land)

1. **Fix the dist / globals.css pipeline so matix is installable.** matix cannot
   compete, differentiate, or be agent-discovered if `npm install` doesn't work. This
   is priority zero, full stop. (Already tracked as the npm-dist blocker.)
   _Second-pass update: urgency ↑ — Astryx hit ~60k weekly downloads by week 2.5. The
   window before it becomes the default React+agent choice is months, not years._
2. **Make the positioning decision** (see fork below) before building more surface
   area, so the roadmap isn't built blindly into Meta's shadow.

### P1 — press the live advantages

3. **Double down on charts + motion.** More chart types, richer animation, interaction
   polish. This is where matix is ahead of Meta _right now_ — extend the lead while it
   exists. _Second-pass update: window confirmed holding — five Astryx releases with
   zero movement on the canary charts/vega packages; their energy is going to
   a11y/forms/templates. The only row with no Astryx velocity — weight it accordingly._
4. **Productize the distinctive themes.** Treat Liquid Glass / Neumorph / Claymorphic
   (+ new ones) as the headline product, not the component checklist. A gallery-quality
   themes showcase. This is the moat.

### P2 — close gaps that are now table stakes (adopt their good ideas, scoped to matix's size)

5. **Build the CLI for real + ship an MCP server / `llms.txt`.** No need for Meta's
   whole surface — start with `component` / `docs` / `--json` / `--dense` and a minimal
   MCP that lets Claude Code / Cursor discover components. Cheapest way to ride the
   exact wave Astryx is publicizing.
   _Second-pass blueprint (copy their shape, it's small): (a) ship `docs.mjs` inside
   the npm package so agents read docs offline; (b) MCP = two tools, `search` + `get`;
   (c) `matix init --features agents` generating CLAUDE.md / Cursor rules that teach
   blocks-first → component-props workflow; (d) promote `blocks/` from docs-site
   content into CLI-injectable templates as part of this._
6. **Reconsider the styling escape hatch.** At minimum add a documented `className` +
   CSS-var override path. Being stricter than Meta on lock-in is a losing stance.
7. **Add swizzle/eject.** High perceived value, modest effort; answers the "will I
   outgrow it" objection.

### P3 — patterns to absorb over time

8. `doctor`, codemods / `upgrade`, self-describing manifest, template/block injection
   via CLI.

### Explicitly do NOT

- Chase 150 components — matix will lose that race and dilute the curation that is its
  advantage.
- Try to out-enterprise Meta.

---

## The strategic fork worth deciding

**Do you want matix to stay a standalone library, or reposition as a distinctive
_aesthetic + charts layer_ that could even sit alongside / on top of systems like
Astryx?** Both are viable; they lead to different roadmaps.

- **Standalone:** full P0→P2 path, own the "beautiful + tiny" niche end to end.
- **Layer:** focus on themes + charts + motion, interoperate rather than compete on
  breadth.

Either way, **P0.1 (installable dist) is unconditional** — it blocks everything.

---

## Component & family map

Family-by-family inventory. matix ships **43 components + 10 charts (53)**; Astryx's
public `core/src` exposes **~99** (they market 150+ counting sub-exports and `lab/`).
The gap is real but concentrated in **layout primitives, typography, and
input-density** — not in the areas matix has chosen to polish.

### Scoreboard by family

| Family                  | matix  | Astryx | Verdict                                                           |
| ----------------------- | :----: | :----: | ----------------------------------------------------------------- |
| Layout & structure      |   2    |   13   | Astryx dominant — matix has almost no layout primitives           |
| Typography & content    |   2    |   11   | Astryx dominant                                                   |
| Foundation / primitives |   7    |   15   | Astryx broader; matix covers the essentials                       |
| Buttons & actions       |   2    |   5    | Astryx broader                                                    |
| Form inputs             |   9    |   18   | Astryx much broader (many input variants)                         |
| Form structure          |   2    |   3    | Parity                                                            |
| Overlays & menus        |   7    |   14   | Astryx broader (command palette, hover/context)                   |
| Navigation & disclosure |   5    |   11   | Astryx broader (nav shells, pagination)                           |
| Data display & feedback |   4    |   7    | Astryx broader; matix's DataTable is richer                       |
| Date & time             |   3    |   5    | **Different approach** — matix ships pickers, Astryx ships inputs |
| Charts / data viz       | **10** | canary | **matix leads decisively**                                        |

### Layout & structure

| matix                 | Astryx                                                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Separator, ScrollArea | AppShell, Layout, Section, Grid, Stack, HStack, VStack, Center, AspectRatio, Divider, Resizable, OverflowList, Outline |

> **Biggest coverage gap.** matix has no stack/grid/app-shell primitives — it assumes
> the consuming app owns layout. Astryx ships a full primitive layer. If matix adds any
> here, `Stack`/`Grid`/`AppShell` are the highest-leverage.

### Typography & content

| matix      | Astryx                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------- |
| Code, Kbd* | Heading, Text, Blockquote, Code, CodeBlock, Markdown, Citation, Timestamp, Link, List, MetadataList |

> matix leans on native elements + app typography; Astryx ships a typographic system.
> `Markdown`/`CodeBlock` matter for AI-output-heavy UIs. _(\*Kbd also counts as a primitive.)_

### Foundation / primitives

| matix                                                       | Astryx                                                                                                                                           |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Avatar, Badge, Skeleton, Spinner, Kbd, Card, VisuallyHidden | Avatar, AvatarGroup, Badge, Icon, Kbd, Skeleton, Spinner, StatusDot, Thumbnail, Token, VisuallyHidden, Card, ClickableCard, SelectableCard, Item |

> Close on essentials. Astryx adds AvatarGroup, StatusDot, Thumbnail, and card variants
> (Clickable/Selectable) matix folds into props.

### Buttons & actions

| matix          | Astryx                                                          |
| -------------- | --------------------------------------------------------------- |
| Button, Toggle | Button, ButtonGroup, IconButton, ToggleButton, SegmentedControl |

> matix collapses IconButton into `Button` props. `ButtonGroup` + `SegmentedControl` are
> cheap, high-use additions.

### Form inputs

| matix                                                                                | Astryx                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input, Textarea, NumberField, Checkbox, RadioGroup, Switch, Slider, Select, Combobox | TextInput, TextArea, NumberInput, CheckboxInput, CheckboxList, RadioList, Switch, Slider, Selector, MultiSelector, Typeahead, Tokenizer, FileInput, DateInput, DateTimeInput, DateRangeInput, TimeInput, InputGroup |

> Core inputs at parity (naming aside: matix `Combobox` ≈ Astryx `Typeahead`, `Select`
> ≈ `Selector`). Astryx adds MultiSelector, Tokenizer, FileInput, InputGroup, and a full
> date/time _input_ family.

### Form structure

| matix       | Astryx                         |
| ----------- | ------------------------------ |
| Field, Form | Field, FieldStatus, FormLayout |

### Overlays & menus

| matix                                                      | Astryx                                                                                                                                              |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dialog, AlertDialog, Drawer, Popover, Tooltip, Menu, Toast | Dialog, AlertDialog, Popover, HoverCard, Tooltip, Overlay, Layer, Lightbox, Toast, DropdownMenu, ContextMenu, MoreMenu, CommandPalette, PowerSearch |

> matix `Menu` ≈ Astryx `DropdownMenu`. matix uniquely ships `Drawer`. Gaps worth noting:
> **CommandPalette**, ContextMenu, HoverCard, Lightbox.

### Navigation & disclosure

| matix                                                    | Astryx                                                                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| NavigationMenu, Breadcrumb, Tabs, Accordion, Collapsible | Breadcrumbs, Pagination, TabList, TopNav, SideNav, MobileNav, NavMenu, NavItem, NavIcon, Toolbar, Collapsible |

> matix uniquely ships `Accordion`. Astryx ships full nav _shells_ (Top/Side/Mobile) —
> matix keeps those as docs-site blocks, not library components. `Pagination` + `Toolbar`
> are gaps.

### Data display & feedback

| matix                                              | Astryx                                                           |
| -------------------------------------------------- | ---------------------------------------------------------------- |
| Table, DataTable (TanStack), Progress, AlertBanner | Table, TreeList, ProgressBar, EmptyState, Banner, Chat, Carousel |

> matix's `DataTable` (TanStack) is more capable than Astryx's `Table`. Gaps: `TreeList`,
> `EmptyState`, `Carousel`, `Chat`.

### Date & time

| matix                                 | Astryx                                                        |
| ------------------------------------- | ------------------------------------------------------------- |
| Calendar, DatePicker, DateRangePicker | Calendar, DateInput, DateTimeInput, DateRangeInput, TimeInput |

> **Philosophical split.** matix ships complete popover **pickers**; Astryx ships text
> **inputs** + a Calendar and lets you compose. matix's approach is more batteries-included.

### Charts / data viz

| matix                                                                                                         | Astryx                                                          |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| LineChart, AreaChart, BarChart, Sparkline, PieChart, RadialBarChart, Treemap, FunnelChart, RadarChart, Sankey | `charts` + `vega` — **canary only**, wrapper over a peer engine |

> **matix's clearest lead.** 10 production, animated, budget-enforced chart types vs an
> unreleased canary. This is the wedge to widen.

---

## Second pass — what two more weeks of signal changed (2026-07-15)

A follow-up research pass on 2026-07-15 (releases, adoption metrics, HN reception,
their AI docs, `core`'s package.json). The structure of the analysis holds; these are
the deltas.

### 1. Adoption: fast installs, muted buzz — both matter

- **Hard adoption is fast:** 9,059 GitHub stars, **59,605 weekly npm downloads**
  (`@astryxdesign/core`), 239 open issues at 2.5 weeks post-launch. Five releases
  (v0.1.1→v0.1.5) at a ~4-day cadence. → P0 urgency up; the pre-default window is
  months, not years.
- **Organic buzz is strikingly muted:** the HN launch thread got **12 points and
  2 comments**; top comment: _"Looks good but it's hard to trust Meta at this
  point."_ The indie/craft-dev segment — shadcn's audience, and matix's natural
  one — has not been captured. "Not being Meta" is a segment wedge, not a moat.

### 2. Their agent stack is smaller than it looks — and matchable

The actual MCP surface: a **hosted remote server at `astryx.atmeta.com/mcp` exposing
two tools** — `search(query)` and `get(name)`. Everything else is
`npx astryx init --features agents` generating context files (CLAUDE.md / Cursor /
Copilot rules) that teach a 3-step workflow: `template --list` →
`template <name> --skeleton` → `component <Name>`, plus convention guardrails ("no
raw divs, no style={{}}, use tokens"). Two patterns worth copying outright:

- **Docs ship inside the npm package** (`docs.mjs` export) — offline, scrape-free
  agent docs.
- **Template-first agent workflow** — agents assemble pages from templates before
  touching components. Raises the strategic value of matix's `blocks/`.

### 3. Accessibility is an unlisted Astryx strength

Release notes are dominated by a11y hardening: full WAI-ARIA APG tree-view keyboard
pattern, live regions, screen-reader announcements, non-English keyboard nav, ARIA
grid validation. matix's counter is real but inherited: a11y comes from Base UI
(MUI-maintained) rather than being hand-rolled. Say this out loud in positioning.

### 4. "Headless base: tie" was wrong — it's a philosophical split

Astryx core has **zero runtime dependencies** (peerDeps only: react, react-dom,
stylex — no floating-ui, no TanStack, nothing). matix depends on **Base UI at
`1.0.0-rc.0`** plus TanStack for DataTable. Their trade: supply-chain simplicity +
8 years of in-house a11y. Ours: a shared a11y engine we don't maintain — a good
trade, but the RC-version dependency is a fragility to track until Base UI hits 1.0.

### 5. The Tailwind bridge is a shipped artifact

Core exports `tailwind-theme.css` — their tokens as Tailwind utilities. The matix
escape hatch (P2.6) can be a _generated file_, not an architecture change.

### 6. The charts window is confirmed holding

Five releases, zero movement on canary `charts`/`vega`. Their investment is going to
a11y, forms, and templates. Charts remain the only dimension with no Astryx velocity —
matix's clearest lead is stable. P1.3 gets more weight.

### 7. Beta churn is real (and cuts both ways)

Breaking changes in nearly every release (`xdsTokenDefaults`→`tokenDefaults`,
`active`→`accent` color migration, prop removals). Their own docs flag three risks:
_APIs may change before 1.0, CLI surface is early, adoption outside Meta unproven._
"Astryx churns, matix is stable" isn't credible while matix is also pre-1.0 — but
"budgeted, benchmarked, disciplined" is, and this evidence strengthens it.

### Net strategy delta

Priorities stay P0→P3 as written, with three amendments (inlined above):
(a) **compress the P0 timeline** given ~60k downloads/week; (b) **re-scope MCP +
in-package docs** from "big P2 project" to "small, well-specified P2 project" using
their 2-tool blueprint; (c) **promote blocks/templates** into the agent story.

---

## Appendix — Astryx facts (as of 2026-07)

- **License / status:** MIT, public Beta, launched 2026-06-28.
- **Scale:** 150+ components, 13,000+ internal apps, ~8 years internal maturity.
- **Stack:** React + StyleX (authoring), TypeScript, pnpm 10, Node 22+.
- **Packages:** `@astryxdesign/core`, `/cli`, `/build` (Babel/PostCSS/Vite plugins),
  `/theme-*` (7 themes), `/charts` + `/vega` (canary), plus an unpublished `lab/`.
- **Principles:** guidance over enforcement · strong documented conventions · unified
  human–AI experience · measurement-driven evolution.
- **Agent stack:** hosted MCP server (`astryx.atmeta.com/mcp`, two tools: `search`,
  `get`) + CLI (`init`, `component`, `search`, `docs`, `template`, `hook`, `swizzle`,
  `upgrade`, `theme build`, `discover`, `doctor`, `manifest`); global flags `--json`,
  `--detail`, `--dense`, `--lang`; programmatic `@astryxdesign/cli/api`; in-package
  `docs.mjs`; `init --features agents` generates CLAUDE.md / Cursor / Copilot rules.
- **Dependencies:** core has zero runtime deps — peerDeps only (`react` ≥19,
  `react-dom` ≥19, `@stylexjs/stylex` ^0.19); ships `reset.css`, `astryx.css`,
  `tailwind-theme.css`.
- **Adoption (2026-07-15):** 9,059 stars · 755 forks · 239 open issues · ~59.6k weekly
  npm downloads of core · v0.1.5 · ~4-day release cadence.
- **Reception:** HN launch thread 12 points / 2 comments; top comment cites Meta trust.
- **Sources:** github.com/facebook/astryx · astryx.atmeta.com/blog/introducing-astryx ·
  astryx.atmeta.com/docs/working-with-ai · news.ycombinator.com/item?id=48665555 ·
  api.npmjs.org download stats.
