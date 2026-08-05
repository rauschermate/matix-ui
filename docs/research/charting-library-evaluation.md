# Charting library evaluation — @matix/charts architecture

**Date:** 2026-07-03
**Status:** decided — custom SVG engine; scope in "Decision" section below
**Decision owner:** @rauschermate

## Requirements

Charts must uphold the library's core promises:

1. **Performance at scale** — large datasets (10k–100k+ points) without jank.
2. **Purposeful motion** — polished enter motion, immediate data updates, and
   `prefers-reduced-motion` respected.
3. **Scalable design system** — theming flows from `@matix/tokens` CSS custom
   properties across all 7 themes with zero per-theme chart code.
4. **Bundle discipline** — the library-wide norm is <5KB gzipped per component;
   the original design doc budgeted ~15KB for a shared chart runtime.

## Candidates evaluated

All bundle numbers below are real measurements (esbuild/bundlejs tree-shaken
builds, gzipped), not blog figures.

| Candidate                                       | Gzipped floor                | Large data                                                      | Animations                 | CSS-var theming                    | SSR                           | A11y |
| ----------------------------------------------- | ---------------------------- | --------------------------------------------------------------- | -------------------------- | ---------------------------------- | ----------------------------- | ---- |
| Recharts 3 (SVG)                                | ~136 KB                      | ❌ fails at ~10k pts                                            | OK                         | ✅ native                          | ❌                            | ✅   |
| Chart.js 4 + react-chartjs-2 (canvas)           | 54–63 KB                     | ✅ via decimation plugin                                        | OK                         | ❌ JS bridge                       | ❌                            | ❌   |
| Apache ECharts 6 (canvas)                       | 132.6 KB (zero chart types!) | ✅✅ progressive rendering, millions                            | ✅✅ universal transitions | ❌ JS bridge (v6 `setToken` helps) | partial (`renderToSVGString`) | ❌   |
| uPlot 1.6 (canvas) — _incumbent per design doc_ | 23.2 KB                      | ✅✅ 166k pts in ~25ms; 4–7× less CPU/RAM than Chart.js/ECharts | ❌ **none, by design**     | ❌ JS bridge                       | ❌                            | ❌   |
| d3-scale + d3-shape + d3-axis (SVG)             | 26.3 KB                      | needs downsampling                                              | ✅ CSS/WAAPI               | ✅ native                          | ✅                            | ✅   |
| visx (@visx/scale + @visx/shape)                | 33.6 KB                      | needs downsampling                                              | ✅                         | ✅ native                          | ✅                            | ✅   |
| Observable Plot                                 | ~50–80 KB (est.)             | —                                                               | —                          | —                                  | —                             | —    |

Rejected outright: Recharts (9× over budget; maintainers concede it is not the
performance option — documented multi-second renders at 10k points; SVG
node-per-point is an architectural ceiling). ECharts (8.8× over budget with
zero chart types registered — the weight is zrender + core, tree-shaking cannot
close the gap). Chart.js (3.5× over budget; non-shakeable core). Observable
Plot (imperative mount API, not composable; not tree-shakeable). WebGL
entrants (webgl-plot, regl-scatterplot) are narrow specialists, not
general-purpose.

## Key findings that changed the picture

### 1. uPlot conflicts with two of our three requirements

The design doc pre-selected uPlot. It remains the fastest non-WebGL renderer
(SciChart 2026 benchmark: 166,650 points in ~25ms), but:

- **No animation support, by design.** The author considers animations "pure
  distractions." We would hand-roll rAF interpolation _against_ the library.
- **Canvas theming bridge.** All 7 themes would need `getComputedStyle` reads
  and manual redraws on theme switch — charts would be the only place in the
  library where tokens don't cascade via CSS.
- **23.2KB real size**, not the ~15KB the design doc assumed.
- No SSR, bolt-on a11y, single-maintainer bus factor.

### 2. "Large datasets" is really a downsampling problem

A screen can only display ~2× its pixel width of line-chart points; beyond
that, every renderer does wasted work. Chart.js's LTTB decimation takes a
10k-point render from 4–8s to ~100ms. With downsampling in _our_ core, a
100k-point series becomes a single ~1–2k-point `<path>` — and the renderer
choice is no longer dictated by dataset size for line/area charts. The genuine
canvas/WebGL territory is per-point marks at scale (e.g. 100k-point scatter),
which is out of scope for Tier 1.

### 3. SVG is the only renderer where our theming model is free

`stroke: var(--chart-series-1)` cascades through every theme (light/dark,
Liquid Glass, Skeuomorphic, high-contrast, density variants) with zero JS —
identical to every other matix component. It also gives CSS/WAAPI animations
under our existing "CSS over JS" convention, `prefers-reduced-motion` via
media query, server-renderable static charts, and real ARIA semantics.

## Recommendation: custom zero-dependency SVG engine

Build our own small chart core, rendering SVG through React:

- **`core/scales`** — linear / time / band scales + nice-tick generation.
  Vendor the subtle algorithms from d3 (ISC license; upstream-notice precedent
  already exists in this repo) rather than depending on d3-scale's 18KB.
- **`core/shapes`** — line / area / bar path generators; monotone-cubic curve.
- **`core/lttb`** — built-in LTTB downsampling, first-class (not a plugin).
- **Components** — LineChart, AreaChart, BarChart, Sparkline (Tier 1 per
  design doc), styled with StyleX, series colors from new chart palette tokens
  in `@matix/tokens`.

**Budget estimate:** ~4–5KB gz shared core + 1–2KB per chart ≈ under 12KB for
all four Tier 1 charts — less than uPlot's runtime alone, within per-component
discipline.

**Costs accepted:** highest build effort of the options (mitigated by vendoring
d3's tick/scale algorithms); SVG cannot serve per-point marks at 100k+ scale —
a big-data canvas tier (uPlot or custom) stays an explicitly separate, later
decision. If the recommendation is accepted, drop the `uplot` peer dependency
from `@matix/charts` until that tier is actually scoped.

## Chart type landscape and v1 scope

Survey across Recharts, Chart.js, ECharts, shadcn/ui, and Tremor. The dividing
line: canvas is genuinely required only for the **"many independent marks"**
family (large scatter/bubble, dense matrix heatmaps, tick-level candlesticks,
real-time streaming). Every classic dashboard chart is arcs, rects, and single
paths — SVG territory, where token theming and CSS animation compound.

| Chart type                   | Who ships it                | SVG viable?                   | Canvas truly needed when                         |
| ---------------------------- | --------------------------- | ----------------------------- | ------------------------------------------------ |
| Line / Area (stacked)        | everyone                    | ✅ one path per series + LTTB | real-time streaming only                         |
| Bar (grouped/stacked/horiz.) | everyone                    | ✅ to ~2–3k bars              | effectively never (downsample)                   |
| Sparkline                    | Tremor, uPlot users         | ✅ trivially                  | never                                            |
| Pie / Donut                  | everyone                    | ✅ arcs                       | never                                            |
| Radial bar / gauge           | Recharts, shadcn, ECharts   | ✅ arcs                       | never                                            |
| Radar / polar                | Recharts, Chart.js, ECharts | ✅ polygon per series         | never                                            |
| Scatter / bubble             | everyone                    | ⚠️ to ~3–5k points            | **yes at 10k+ pts — the canonical canvas chart** |
| Heatmap (matrix / calendar)  | ECharts, visx               | ⚠️ calendar/small matrix OK   | yes for dense matrices (100×100+)                |
| Candlestick / OHLC           | ECharts, Chart.js plugin    | ⚠️ ~500 sessions OK           | yes for tick-level data                          |
| Funnel                       | Recharts, Tremor, ECharts   | ✅ few trapezoids             | never                                            |
| Treemap / Sankey             | Recharts, ECharts           | ✅ (layout algo is the cost)  | rarely                                           |
| Network graph, geo/map       | ECharts                     | ❌                            | yes — and out of design-system scope             |

## Decision (2026-07-03)

Architecture: **custom zero-dependency SVG engine** as recommended above.
Scope, decided:

- **v1** — core SVG engine + the four Tier 1 charts: **Line, Area, Bar,
  Sparkline**. _Shipped._
- **v1.1** — all remaining SVG-viable (✅) types: **Pie/Donut, RadialBar/Gauge,
  Radar, Funnel, Treemap, Sankey**, plus horizontal bars. _Shipped._ The
  shared engine grew a polar/arc core (`core/arc.ts`, `core/polar.ts`) and two
  layout algorithms (`core/treemap.ts` squarify, `core/sankey.ts`); the whole
  package is 33.68KB gz across eleven charts after the July 2026 accessibility,
  SSR, formatting, color-stability, validation, categorical fill-treatment,
  and Treemap secondary-value additions. Each chart remains under the 5KB
  marginal budget.
- **v2** — canvas tier for the types that genuinely require it (large
  scatter/bubble, dense heatmaps, tick-level candlestick, real-time
  streaming). Renderer choice (uPlot vs custom) decided then; the `uplot`
  peer dependency is dropped until this tier is scoped.

### Motion contract amendment (2026-07-13)

For v1 and v1.1, `animate` controls a chart's first-render entry motion only.
Subsequent data and size updates render their new geometry immediately. This
keeps updates deterministic, interruptible by default, and free of a JavaScript
interpolation runtime while CSS continues to honor `prefers-reduced-motion`.

Animated data transitions are not a v1 requirement. If product research shows
that interpolating updates materially improves comprehension, it must be added
as an opt-in capability with defined interruption semantics, tests for rapid
updates, reduced-motion behavior, and explicit bundle and frame-time budgets.

## Alternatives considered and kept alive

- **Tiered SVG + uPlot from day one** — covers the 100k-scatter tier
  immediately, but doubles the rendering models to build, theme, and test.
- **visx instead of hand-rolling** — buys proven scale/shape correctness for
  ~34KB and a permanent third-party dependency; 2× over the shared budget.
