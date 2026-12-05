# matix-ui vs. Astryx — Competitive Analysis & Action Plan

> Context: On 2026-06-28 Meta open-sourced **Astryx** (MIT), a React + StyleX design
> system with the same core thesis as matix-ui: themeable tokens, monorepo of
> `core`/`cli`/`charts`/`themes`, and "agent-ready" tooling. This document compares
> the two, identifies where matix leads and where it trails, and sets a prioritized
> action plan.
>
> _Authored: 2026-07-09. Source audit updated 2026-07-15 against Astryx `v0.1.6`.
> Strategy updated 2026-08-04 to record matix's deliberate StyleX-only styling
> contract; the competitive evidence remains the July source-audit snapshot._

---

## The honest strategic reality

Astryx substantially overlaps matix-ui's product thesis: a React + StyleX component
system with themeable tokens, charts, and agent-facing tooling. It also brings eight
years of component and interaction heritage inside Meta, 150+ marketed components, a
working npm pipeline, and a large CLI/documentation system.

That does **not** make Astryx the automatic market default, and it does not make the
products identical. Astryx's public packaging, themes, CLI, and APIs are still beta.
The correct strategic conclusion is narrower: **matix should not race Astryx on raw
component breadth or enterprise workflow coverage.** It should ship a dependable
standalone library and be measurably better at compact consumer cost, chart quality,
effect-driven themes, motion, and out-of-the-box polish.

---

## Side-by-side

| Dimension                      | matix-ui                                                                                          | Astryx                                                                                   | Current assessment                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Components                     | 44 component export paths + 10 chart entry points                                                 | 150+ marketed; 105 capitalized core component exports                                    | **Astryx breadth**                                                      |
| Maturity                       | Months; pre-publish                                                                               | 8 years/13k internal apps, but public packages and APIs are beta                         | **Astryx interaction heritage; OSS maturity is less settled**           |
| Authoring                      | StyleX; intended compile-time extraction                                                          | StyleX; published precompiled JS/CSS                                                     | Same authoring bet; Astryx distribution works today                     |
| Consumer styling               | Props, themes, and typed StyleX `sx`; framework-neutral overrides intentionally omitted           | `className`, `style`, CSS variables, stable selectors, optional `xstyle`                 | Astryx is more interoperable; matix is deliberately more constrained    |
| Themes                         | Liquid Glass, Skeuomorphic, Claymorphic, Swiss + contrast/density modes                           | Neutral, butter, chocolate, matcha, stone, gothic, y2k; several are strongly styled      | Different aesthetic approaches; neither is neutral-only                 |
| Charts                         | Custom zero-dependency React/SVG engine; 10 entry points; animated and budget-gated               | Active D3 config-model package with 12 marks and WebGL variants; canary-only             | **matix ready-made/non-Cartesian lead, actively contested**             |
| Performance governance         | Hard own-code size budgets and statistical regression gates                                       | Bundle measurement and PR reporting; no hard rejection threshold found                   | **matix**                                                               |
| Delivered consumer performance | Not yet measurable from a valid npm artifact; current gates omit CSS and external peers           | Published artifact; all-component CSS is ~124 KB raw/~20.6 KB gzip                       | **Unproven until measured in one consumer harness**                     |
| Agent tooling                  | CLI stub; no canonical registry                                                                   | CLI, templates, manifest, in-package docs, codemods, swizzle, hosted two-tool MCP        | **Astryx**                                                              |
| npm distribution               | Broken: uncompiled StyleX, missing exported CSS/declarations, no publish workflow                 | Prebuilt CSS/JS; normal consumers need no Babel/PostCSS plugin                           | **Astryx**                                                              |
| Runtime dependency model       | Base UI + optional TanStack; StyleX/React peers                                                   | No direct dependencies; React, ReactDOM, and StyleX runtime peers                        | Real architectural trade-off, not “zero dependencies”                   |
| Accessibility                  | Base UI foundation plus axe coverage for all component test files and first-party chart semantics | In-house APG behavior, shared focus/announcement hooks, unit tests, changed-story axe CI | **Astryx breadth; matix has meaningful first-party ownership**          |
| React compatibility            | Advertises React >=18, currently tested only in a React 19 workspace                              | Requires React >=19                                                                      | Potential **matix** reach advantage after a compatibility matrix exists |
| Public traction (2026-07-15)   | Pre-publish                                                                                       | 9,088 stars; npm reports 59,605 weekly core downloads                                    | Strong Astryx attention/distribution activity, not verified adoption    |

---

## Where matix stands out (real, defensible)

1. **A stronger ready-made chart product today.** Matix has polished chart-specific
   APIs, broad non-Cartesian coverage, animation, accessible data, and hard marginal
   and package budgets. Astryx's chart work is moving quickly, but remains canary-only
   and has explicit interaction, documentation, test, and accessibility gaps.
2. **Performance governance.** Matix enforces own-code bundle ceilings and compares
   benchmark baselines on every PR. That is a credible engineering advantage.
   However, “faster than Astryx” is not yet a defensible product claim because the
   published artifact, CSS, and library-specific peer cost have not been measured in
   the same consumer harness.
3. **Material and effect-driven themes.** Astryx now has distinctive token,
   typography, and component-skin themes, so “beautiful versus neutral” is false.
   Matix's narrower distinction is its coherent material/effect systems — especially
   Liquid Glass, Skeuomorphic, and Claymorphic — paired with motion and data visualization.
4. **Potential React 18 reach.** Astryx requires React 19. Matix advertises React 18,
   which could matter for adoption, but only after CI proves the advertised range.
5. **One controlled styling model.** Matix intentionally limits visual customization
   to component props, themes, and typed StyleX `sx` overrides. This narrows adoption
   for teams that require framework-neutral CSS, but avoids maintaining overlapping
   cascade contracts and protects the quality of the built-in visual systems.

## Where Astryx is a lot better

1. **Installability.** Consumers import prebuilt reset, component, and theme CSS. The
   build plugins are for source/swizzled StyleX builds, not the ordinary stable setup.
2. **Coverage.** Astryx includes layout, typography, navigation shells, AI/chat,
   markdown, complex search, and dense enterprise input families that matix does not
   intend to match.
3. **Agent and ownership tooling.** The hosted MCP exposes only `search` and `get`,
   but those tools sit on a substantial registry, generated documentation, template,
   CLI, source-packaging, and test system. The endpoint is small; the backing system
   is not.
4. **Styling interoperability.** Astryx combines `className`, stable selectors,
   semantic variables, and an explicit CSS layer order. This is a broader override
   contract than matix intends to support and a real advantage for teams that require
   plain CSS, CSS Modules, or Tailwind integration.
5. **Public operational maturity.** Releases, provenance, packaging, source exports,
   Storybook previews, and browser-level accessibility checks are already working.

---

## What to learn

- **Make the styling boundary explicit.** Do not add `className` or partial
  framework-neutral overrides. Support visual customization through component props,
  themes, and typed StyleX `sx`; document the accepted interoperability tradeoff and
  keep internal selectors and variables private.
- **Separate performance governance from performance proof.** Keep the existing hard
  gates, then add representative consumer bundles that include extracted CSS and
  library-specific peers. Market the measured result, not the architectural intent.
- **Build one canonical metadata registry.** MDX, `docs.mjs`, CLI output, `llms.txt`,
  templates, and MCP should be generated from the same component/block metadata.
- **Ship machine-readable docs in-package.** Astryx's `docs.mjs` is compact and useful
  offline. It does not require copying Astryx's complete CLI.
- **Use templates before component lookup.** Promote matix's existing blocks into the
  same canonical registry so agents can start with page structure and then retrieve
  exact component contracts.
- **Do not call swizzle cheap.** Robust ejection depends on source packaging, import
  rewriting, path safety, build guidance, versioning, and tests. It belongs after the
  registry and publish contracts are stable.
- **Own accessibility above the primitive layer.** Base UI reduces primitive risk,
  but matix still owns composition, chart semantics, keyboard workflows, theme
  contrast, and browser regressions.
- **Copy artifacts selectively.** Compact in-package docs are useful. A Tailwind token
  bridge would undermine the selected StyleX-only boundary, and shipping every source
  test and document in the core package is not automatically desirable: Astryx core is
  ~3.3 MB compressed/~14.5 MB unpacked.

## How to stand out (positioning)

Do not position matix as “a smaller Astryx,” “the non-Meta option,” or the only
beautiful system. Use a claim the implementation can substantiate:

> **matix is a compact, performance-governed React component and chart library with
> polished defaults, effect-driven themes, and first-class motion and data
> visualization.**

Once the npm artifact and representative consumer harness exist, “tiny and fast” can
be promoted from an engineering goal to a measured product claim.

---

## Action plan

### P0 — make the package and its performance claims real

1. **Finish the npm distribution pipeline.** Compile StyleX, extract and export CSS,
   emit declarations, add a release workflow, and make `are-the-types-wrong`
   blocking. Smoke-test packed artifacts in small Next.js and Vite consumers.
2. **Preserve the StyleX-only styling contract.** Keep visual customization within
   component props, themes, and typed `sx`. Do not add root `className`, stable styling
   selectors, or a parallel Tailwind/CSS Modules cascade contract.
3. **Measure delivered consumer cost.** Add a hard compiled-CSS budget and a small
   scenario harness (for example Button, Dialog, form, DataTable, and chart) that
   includes library-specific peers and reports cold gzip cost. Keep the current
   own-code and runtime-regression gates as complementary checks.
4. **Make peer compatibility truthful.** Resolve the current Base UI mismatch
   (`>=1.0.0` is declared while `1.0.0-rc.0` is installed), constrain/test the broad
   StyleX range, and run a React 18/19 compatibility matrix or narrow the peer range.

### P1 — extend the product advantages that exist now

5. **Deepen chart quality rather than count.** Prioritize interaction polish,
   accessibility, formatting, responsive behavior, animation, and non-Cartesian
   quality. Monitor Astryx canary work; do not add WebGL without a demonstrated
   large-data use case.
6. **Productize the material/effect themes.** Build a gallery-quality showcase and
   add cross-theme visual, browser axe, and keyboard regression coverage. The product
   advantage is sustained design execution, not the mere existence of theme names.
7. **Run a bounded interoperability spike.** Render `@matixui/charts` under an Astryx
   theme and map one theme through an explicit semantic-token adapter. Use the result
   to decide whether an adapter is valuable; do not redesign matix as an Astryx layer
   in the abstract.

### P2 — add agent tooling from one source of truth

8. **Build the canonical registry first.** Generate in-package docs, CLI
   `component`/`docs`/`search`, dense/JSON output, `llms.txt`, and block templates from
   it. Add the two-tool MCP facade (`search`, `get`) only after those local contracts
   work.

### P3 — add ownership and migration machinery when the contracts are stable

9. Add swizzle/eject, `doctor`, codemods/`upgrade`, and integration discovery after
   package layout, source packaging, registry schemas, and versioning are stable.

### Explicitly do NOT

- Chase 150 components or Astryx's enterprise surface area.
- Add root `className`, stable styling selectors, or framework-neutral visual overrides
  solely to match Astryx's interoperability surface.
- Add WebGL/canvas infrastructure without a concrete workload that needs it.
- Claim end-user performance leadership before the consumer harness includes CSS and
  library-specific peers.
- Build positioning around Meta distrust or a two-comment launch thread.

---

## Product architecture: standalone core, interoperable packages

The previous “standalone versus aesthetic layer” framing was a false binary.

- **`@matixui/components` remains standalone.** It owns its design contract and does not
  depend on Astryx.
- **`@matixui/charts` remains independently consumable.** It can work inside matix,
  Astryx, or application-owned design systems without forcing component-library
  adoption.
- **Adapters are optional products, not the architecture.** A token/theme adapter must
  prove that reset, variable, and cascade conflicts are manageable before it earns a
  roadmap commitment.

Installable distribution remains unconditional and blocks every model.

---

## Component & family map

Family-by-family inventory. matix ships **44 component export paths + 10 chart entry
points (54)**; Astryx `v0.1.6` has **105 capitalized core component export paths** and
markets 150+ components by counting subcomponents and related surfaces. The gap is
real but concentrated in **layout primitives, typography, and input-density** — not
in the areas matix has chosen to polish. The family map is a product-surface snapshot,
not an exhaustive count of every exported subcomponent.

### Scoreboard by family

| Family                  | matix  | Astryx | Verdict                                                           |
| ----------------------- | :----: | :----: | ----------------------------------------------------------------- |
| Layout & structure      |   2    |   13   | Astryx dominant — matix has almost no layout primitives           |
| Typography & content    |   2    |   11   | Astryx dominant                                                   |
| Foundation / primitives |   7    |   15   | Astryx broader; matix covers the essentials                       |
| Buttons & actions       |   3    |   5    | Astryx broader                                                    |
| Form inputs             |   9    |   18   | Astryx much broader (many input variants)                         |
| Form structure          |   2    |   3    | Parity                                                            |
| Overlays & menus        |   7    |   14   | Astryx broader (command palette, hover/context)                   |
| Navigation & disclosure |   6    |   11   | Astryx broader through full navigation shells                     |
| Data display & feedback |   4    |   7    | Astryx broader; table capability needs scenario comparison        |
| Date & time             |   3    |   5    | **Different approach** — matix ships pickers, Astryx ships inputs |
| Charts / data viz       | **10** | canary | **matix leads today; Astryx is moving quickly**                   |

### Layout & structure

| matix                 | Astryx                                                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Separator, ScrollArea | AppShell, Layout, Section, Grid, Stack, HStack, VStack, Center, AspectRatio, Divider, Resizable, OverflowList, Outline |

> **Biggest coverage gap.** matix has no stack/grid/app-shell primitives — it assumes
> the consuming app owns layout. Astryx ships a full primitive layer. Do not infer a
> matix roadmap item from the inventory alone; add `Stack`/`Grid`/`AppShell` only when
> target workflows demonstrate that library-owned layout is valuable.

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

| matix                      | Astryx                                                          |
| -------------------------- | --------------------------------------------------------------- |
| Button, IconButton, Toggle | Button, ButtonGroup, IconButton, ToggleButton, SegmentedControl |

> Astryx additionally ships `ButtonGroup` and `SegmentedControl`. Add either only from
> demonstrated matix use cases, not to close the inventory count.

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

| matix                                                                | Astryx                                                                                                        |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| NavigationMenu, Breadcrumb, Pagination, Tabs, Accordion, Collapsible | Breadcrumbs, Pagination, TabList, TopNav, SideNav, MobileNav, NavMenu, NavItem, NavIcon, Toolbar, Collapsible |

> matix uniquely ships `Accordion`. Astryx ships full nav _shells_ (Top/Side/Mobile) —
> matix keeps those as docs-site blocks, not library components. `Toolbar` remains a
> gap; full navigation shells should remain application/blocks concerns unless product
> use cases justify promoting them.

### Data display & feedback

| matix                                              | Astryx                                                           |
| -------------------------------------------------- | ---------------------------------------------------------------- |
| Table, DataTable (TanStack), Progress, AlertBanner | Table, TreeList, ProgressBar, EmptyState, Banner, Chat, Carousel |

> Matix's TanStack-backed `DataTable` and Astryx's plugin-based `Table` both cover
> advanced behavior; “more capable” requires a scenario-by-scenario comparison rather
> than an inventory judgment. Astryx additionally ships `TreeList`, `EmptyState`,
> `Carousel`, and `Chat`.

### Date & time

| matix                                 | Astryx                                                        |
| ------------------------------------- | ------------------------------------------------------------- |
| Calendar, DatePicker, DateRangePicker | Calendar, DateInput, DateTimeInput, DateRangeInput, TimeInput |

> **Philosophical split.** matix ships complete popover **pickers**; Astryx ships text
> **inputs** + a Calendar and lets you compose. matix's approach is more batteries-included.

### Charts / data viz

| matix                                                                                                         | Astryx                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| LineChart, AreaChart, BarChart, Sparkline, PieChart, RadialBarChart, Treemap, FunnelChart, RadarChart, Sankey | D3 config-model `Chart` with 12 SVG/WebGL marks (`bar`, `line`, `area`, `dot`, `band`, candlestick/error/reference marks, and GL variants) — **canary only** |

> **matix's clearest current implementation lead.** It has broader ready-made and
> non-Cartesian coverage, animation, accessible data, and hard budgets. Astryx has four
> marks assessed as ship-ready for canary, plus explicit tooltip, documentation, test,
> and accessibility work remaining. Protect the lead through quality rather than an
> indiscriminate chart-count race.

---

## Evidence and caveats

### Public traction is not the same as adoption

GitHub attention and npm traffic justify urgency, but they do not prove how many teams
have adopted Astryx in production. Automated installs, CI, mirrors, and Astryx's
per-commit canary publishing can all contribute to download counts. Describe the
public signals as **traction or distribution activity**, not hard adoption. Likewise,
a two-comment Hacker News thread cannot establish that an indie segment is available
or that Meta distrust is a useful wedge.

### Internal heritage and public maturity are separate clocks

Astryx legitimately carries eight years of component, accessibility, and interaction
experience from 13,000+ internal applications. Its public package boundaries, theme
contracts, CLI, source-build path, and semver guarantees are nevertheless beta and
changing quickly. Matix should respect the former without treating the latter as an
unassailable eight-year head start.

### Performance needs an apples-to-apples artifact

Matix's hard size and benchmark gates are real, but its size walker ignores external
imports and the current dist contains uncompiled StyleX without extracted CSS. Astryx
measures JS dependency graphs and always includes its complete `astryx.css` in bundle
scenarios, but no hard CI budget was found. A single packed-consumer harness is needed
before either implementation can be called faster for users.

### Astryx's no-plugin setup has a fixed CSS and install-footprint cost

The published core package trades simple consumption for one all-component stylesheet
(~124 KB raw/~20.6 KB gzip). The `v0.1.6` tarball contains 2,345 files, including
source, tests, and documentation, and is ~3.3 MB compressed/~14.5 MB unpacked. JS
subpath exports can tree-shake; the documented CSS import is not component-pruned.
This is a useful benchmark for matix's extraction design, not a reason to copy its
packaging wholesale.

### Accessibility is shared ownership

Astryx's in-house accessibility depth and changed-Storybook axe job are strengths.
Matix also owns more than the previous analysis credited: every component test file
uses axe, and the chart package supplies accessible tables, labels, and formatting.
Base UI reduces primitive risk but cannot validate composed workflows, visual theme
contrast, or custom chart behavior.

---

## Appendix — Astryx facts (as of 2026-07-15)

- **Audit basis:** repository `main` at `eba4f34`; npm core `v0.1.6`.
- **License / status:** MIT, public beta, launched publicly in June 2026.
- **Scale:** 150+ marketed components, 105 capitalized core component export paths,
  13,000+ internal apps, and about eight years of internal heritage.
- **Stack:** React 19+, StyleX `^0.19`, TypeScript, pnpm 11, Node 22+.
- **Packages:** `@astryxdesign/core`, `/cli`, `/build`, seven `/theme-*` packages,
  `/charts` + `/vega` under canary tags, plus an unpublished `lab` package.
- **Stable consumption:** import `reset.css`, `astryx.css`, and a theme stylesheet;
  no Babel/PostCSS/Vite plugin is required. `@astryxdesign/build` supports source and
  swizzled StyleX builds.
- **Themes:** neutral, butter, chocolate, matcha, stone, gothic, and y2k. Several
  override typography, motion, radius, shadow, palettes, and component treatments.
- **Charts:** active D3 config-model implementation with 12 SVG/WebGL marks. Bar,
  line, area, dot, and core chrome are assessed as ship-ready for canary; stable and
  full accessibility readiness remain outstanding.
- **Dependencies:** core has no direct `dependencies` field; required runtime peers
  are React >=19, ReactDOM >=19, and `@stylexjs/stylex` `^0.19`.
- **Published artifact:** 2,345 files, ~3.3 MB compressed/~14.5 MB unpacked;
  `astryx.css` is ~124 KB raw/~20.6 KB gzip.
- **Agent stack:** hosted MCP (`search`, `get`), extensive CLI and programmatic API,
  in-package `docs.mjs`, templates, generated agent instructions, swizzle, doctor,
  codemods, manifest, and integration discovery.
- **Performance tooling:** bundle graph/CSS measurement and PR size reporting were
  found; no hard bundle-size rejection threshold was found.
- **Public signals:** 9,088 stars, 756 forks, 266 open issues/PRs, and 59,605 npm core
  downloads for 2026-07-08 through 2026-07-14. These are traction signals, not a
  verified user count.
- **Primary sources:** [repository](https://github.com/facebook/astryx),
  [core quick start](https://github.com/facebook/astryx/tree/main/packages/core#quick-start),
  [charts package](https://github.com/facebook/astryx/tree/main/packages/charts),
  [chart readiness audit](https://github.com/facebook/astryx/blob/main/docs/CHARTV2_READINESS.md),
  [GitHub repository API](https://api.github.com/repos/facebook/astryx),
  [npm package metadata](https://registry.npmjs.org/@astryxdesign/core/latest), and
  [npm weekly downloads](https://api.npmjs.org/downloads/point/last-week/%40astryxdesign%2Fcore).
