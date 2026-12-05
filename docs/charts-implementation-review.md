[[# Chart Implementation Review

**Reviewed:** 2026-07-11  
**Branch:** `charts-review`  
**Base commit:** `0cd1b8a`

## Executive summary

The chart implementation is solid. The custom SVG engine is a defensible fit for the stated scope, the visual defaults are strong, the geometry code is unusually well tested for a first-party chart package, and the bundle/performance fundamentals are good. I would not replace it with D3, visx, uPlot, Canvas, or a larger charting dependency. I also would not do a broad refactor or add general-purpose memoization.

There are, however, several material gaps between the engineering promises and the current behavior:

1. Charts have an accessible name, but not an accessible representation of their data.
2. Responsive charts do not render meaningful SVG on the server and do not reserve their height before measurement.
3. The public API has no formatting surface for values, axes, or tooltips, and the built-in formatter can misrepresent small values.
4. Stacked area charts can discard important secondary-series extrema during downsampling and treat `null` differently from the documented gap semantics.
5. Several shared layout boundaries are not modeled consistently: marks are not clipped, titled tooltips use the wrong coordinate origin, and dense or radial labels can overflow at realistic mobile widths.

These are real product issues rather than requests for extra abstraction. The rest of the implementation should largely be preserved.

## Review scope

I reviewed the implementation against the project's stated goals in:

- [Core engineering design](matix-ui-design-doc.md)
- [Charting library evaluation and ADR](research/charting-library-evaluation.md)
- [Roadmap](roadmap.md)
- [Benchmark findings](benchmarks/findings.md)
- [Component-set research](research/component-set-comparison.md)

I also reviewed the complete `@matixui/charts` source, tests, MDX documentation, demo/playground integrations, tokens, package entry points, bundle-size checker, and CI configuration.

Verification performed:

| Check                                    | Result                                                     |
| ---------------------------------------- | ---------------------------------------------------------- |
| Chart tests                              | 246 passed across 22 files                                 |
| Chart package typecheck                  | Passed                                                     |
| Chart package build                      | Passed                                                     |
| Full monorepo build                      | Passed                                                     |
| Bundle budgets                           | Passed                                                     |
| Desktop visual review                    | All chart playgrounds reviewed                             |
| Mobile visual review                     | Representative Cartesian, radial, and flow charts reviewed |
| Informal 100k-point pipeline measurement | Median 3.13 ms, p95 4.14 ms after warmup                   |

The local timing is directional, not a portable benchmark. It is useful evidence that the core line pipeline is already fast, but it should not be treated as a CI performance guarantee.

## Findings overview

| Priority | Finding                                                                  | Why it matters                                                                                               |
| -------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| High     | Accessible data representation is missing                                | Screen-reader users receive series names, not the values or relationships conveyed by the chart              |
| High     | Responsive charts are client-only and initially heightless               | This conflicts with the SSR and zero-layout-shift claims                                                     |
| High     | Formatter API is missing                                                 | Common dashboard data such as currency, percentages, units, and small values cannot be represented correctly |
| High     | Stacked area downsampling and null semantics are incorrect in edge cases | Important signals can disappear or be drawn as zero instead of a gap                                         |
| Medium   | Plot coordinate and label boundaries are inconsistent                    | Custom domains, visible titles, dense labels, and mobile radial labels can render incorrectly                |
| Medium   | Stable color-by-id contract is not implemented                           | Reordering or inserting series changes their visual identity                                                 |
| Medium   | Important input assumptions are implicit                                 | Unsorted, non-finite, mixed, or misaligned data can fail silently or produce invalid output                  |
| Medium   | Performance has good foundations but no regression harness               | Current performance is promising, but the project's explicit performance promise is not protected in CI      |
| Decision | Update animation requirement conflicts with the implementation           | The ADR requires update motion while the package intentionally supports mount animation only                 |

## 1. Accessible names do not communicate the data

**Priority: High**

The shared [`chartAriaLabel`](../packages/charts/src/internal/hover.tsx) fallback joins the series labels. Axes and visual marks are hidden from assistive technology, and the tooltip is explicitly pointer-only in the component documentation. As a result, a multi-series chart is typically exposed as an image named something like "Revenue, Cost" without values, categories, trend summary, extrema, or relationships.

Automated accessibility tests can pass this structure because the SVG has a role and a name. They cannot determine whether the chart's information is actually available. This is therefore a semantic coverage gap, not an `axe` failure.

The color guidance also overstates the current behavior. Legends associate labels with color swatches, but marks do not have a second visual differentiator. In forced-colors mode, the palette necessarily repeats system colors for larger series counts. The current package therefore cannot guarantee that information is never conveyed by color alone.

### Recommended change

Define an accessible-data contract rather than making every SVG mark tabbable:

- Separate a concise chart `title` from a richer `description`.
- Support `aria-describedby` and a consumer-provided accessible summary or data table.
- For low-cardinality categorical charts, consider generating a visually hidden table by default.
- For large continuous series, expose a summary/table escape hatch rather than creating thousands of focus targets.
- If interactive exploration is a product requirement, make it opt-in and support arrow-key movement through sampled points with announcements from a live region.
- Narrow the "not by color alone" claim unless line styles, patterns, or another differentiator are implemented.

This preserves the single-focus-target behavior for large charts while making the underlying information available.

## 2. Responsive charts do not provide SSR output or reserve height

**Priority: High**

[`useMeasuredWidth`](../packages/charts/src/internal/use-measure.ts) initializes width to zero and only updates it from `ResizeObserver` in an effect. Responsive chart components conditionally render their inner SVG only after that width becomes positive. The outer wrapper sets relative positioning and width, but does not reserve the requested chart height.

The production server-rendered HTML therefore contains an empty wrapper for the responsive charts. Until hydration and measurement complete:

- JavaScript-disabled output is blank.
- Server output has no chart semantics or static visual.
- The wrapper can start at zero height and then expand, causing layout shift in consumer layouts.

`Sparkline` is the notable exception because it has deterministic dimensions and can render meaningful SVG immediately.

This conflicts with two explicit project claims: that SVG makes the charts server-renderable and that components should avoid layout shift.

### Recommended change

- Apply the known `height` to the outer wrapper immediately so layout space is reserved before measurement.
- Add an explicit `width` or `initialWidth` path for deterministic SSR.
- Render the SVG on the server whenever dimensions are known.
- Add a render-to-string test that verifies the deterministic-size path contains meaningful SVG and accessible text.
- If fully responsive mode remains client-measured, document that mode as client-dependent instead of claiming it provides static SSR output.

An `initialWidth` is necessarily an estimate and can differ from the client container. An explicit `width` is the stronger SSR contract; the responsive behavior can remain the convenient default.

## 3. The formatter surface is not sufficient for production dashboards

**Priority: High**

[`core/format.ts`](../packages/charts/src/core/format.ts) owns fixed formatting behavior. It uses the runtime's default locale, switches to compact notation at a hard-coded threshold, and caps fractional digits. The public chart APIs do not expose formatters for axis ticks, tooltip values, categories, dates, percentages, currency, or units.

This is not just a customization gap. The default formatting can change meaning:

| Input    | Current formatted output |
| -------- | ------------------------ |
| `0.0001` | `0`                      |
| `0.001`  | `0`                      |
| `0.009`  | `0.01`                   |

Typical component-library consumers need locale-aware currency, percentages, durations, byte units, scientific values, domain-specific precision, and controlled time zones. They also need axis and tooltip formatting to agree.

### Recommended change

Add a shared formatter contract that can be used by all chart families. At minimum, cover:

- Numeric values used by axes, labels, and tooltips.
- X-axis values and tooltip headings.
- Category labels.
- Dates with explicit locale and time-zone control.

Callbacks provide the most flexible base API; optional `Intl.NumberFormatOptions` and `Intl.DateTimeFormatOptions` can be convenience layers. Keep the current output as the default where it remains accurate.

Formatted strings must participate in margin estimation. Otherwise a correct currency formatter can introduce clipped labels after this API is added.

## 4. Stacked area charts have two correctness holes

**Priority: High**

### Secondary-series extrema can disappear

In shared sampling, [`useCartesian`](../packages/charts/src/internal/use-cartesian.ts) calculates LTTB indices from the first series and applies those indices to every series. Shared indices are necessary for stacking and cross-series hover alignment, but selecting them from only one series means a narrow spike that exists exclusively in a later series can be omitted.

The full-data domain calculation still sees that spike, so the axis can scale for a value that is not present in the rendered geometry. A manual 10,000-point case confirmed that later-series spike indices can be absent from the sampled set.

### `null` becomes zero in stacked geometry

[`ChartPoint`](../packages/charts/src/core/types.ts) documents `y: null` as a gap for line and area charts. The stacked area path maps the stack spans into drawable points, while [`stackSpans`](../packages/charts/src/core/stack.ts) treats null values as zero. A missing stacked-area observation is therefore drawn into the baseline rather than creating a gap.

### Recommended change

- Select shared samples from a composite signal, such as the stack envelope, instead of only the first series.
- Preserve required extrema from every series, then reduce back to the fixed budget deterministically.
- Define stacked-null semantics explicitly. A shared gap mask is the most consistent interpretation of the existing `null` contract; treating null as zero is acceptable only if documented as a deliberate stacked-mode exception.
- Add regression tests with a secondary-only spike and with null values in each stack position.

This is the one area where changing the sampling logic is justified. The current LTTB implementation itself does not need replacement.

## 5. Plot boundaries and coordinate origins are inconsistent

**Priority: Medium**

There are four concrete symptoms of a shared layout problem.

### Marks are not clipped to the plot area

Line and area marks have no plot `clipPath`. With a consumer-supplied `yDomain`, out-of-domain values can draw across axes and margins. Bar geometry clamps values manually, so behavior differs across chart types.

### Titled tooltips use the wrong origin

[`ChartTooltip`](../packages/charts/src/internal/tooltip.tsx) is positioned inside the outer chart container, but hover coordinates are produced in SVG plot coordinates. When `showLabel` renders a visible title above the SVG, that title adds vertical offset without being added to the tooltip position. Browser measurement confirmed a 27.5 px upward error in the reviewed line-chart case, placing the tooltip close to or over the title.

### Radar labels use fixed space

[`RadarChart`](../packages/charts/src/radar-chart/radar-chart.tsx) reserves a fixed label allowance. At a realistic 300 px chart width, labels from the package's own demo, including "Reliability", "Comfort", and "Efficiency", clip.

### Dense categorical ticks collide

[`BarChart`](../packages/charts/src/bar-chart/bar-chart.tsx) renders every category tick with a fixed axis band and no thinning, truncation, or collision strategy. This becomes unreadable before the chart itself becomes unusably narrow.

The documentation playground also compresses some mobile previews to roughly 97-129 px. That is a documentation-layout issue rather than a chart-engine defect, but it amplifies these failures in the public showcase and should be corrected separately.

### Recommended change

Introduce a small shared plot-frame contract for:

- Outer-container, title, SVG, and plot offsets.
- A unique clip path applied to data marks only.
- Tooltip conversion from plot/SVG coordinates into container coordinates.
- Measured or conservatively estimated label extents.

Then add focused visual tests at 240, 300, and 320 px widths. For categorical axes, use deterministic tick thinning first; truncation with a full accessible label can be the fallback. Radar margins should be derived from estimated label width rather than a constant.

This abstraction is warranted because it removes repeated coordinate bugs. It should not become a general layout engine.

## 6. Series colors are position-based, not id-based

**Priority: Medium**

The types and component docs state that color follows a stable series `id` and never array position. The palette helpers in [`internal/chart.styles.ts`](../packages/charts/src/internal/chart.styles.ts) select slots from the series array index modulo the palette size.

Reordering series or inserting a new series therefore changes existing colors. In live dashboards, rankings, and user-configurable legends, that can cause a user to associate the wrong series with a previously learned color.

### Recommended change

Choose one honest contract:

- If input-order color is intentional, update the types and documentation.
- If stable identity is required, expose an explicit palette slot or color override on each series and preserve it across renders.

Hashing an id is reorder-stable but introduces palette collisions and can produce poor adjacent combinations. An explicit `colorIndex` or token-based color is a more predictable library contract, with an id hash only as an optional fallback.

## 7. Data-shape assumptions need to be explicit and guarded

**Priority: Medium**

Several fast paths depend on contracts that are not clearly part of the public API:

- Cartesian x-values must be sorted for nearest-point bisection and coherent path output.
- A series should use one x-value type consistently; date detection currently relies on early data.
- Values must be finite, but handling of `NaN` and `Infinity` differs by chart family.
- Stacked series must have aligned x-values and compatible lengths.

Automatically sorting every update would add cost and could conceal upstream data errors, so it is not the right default for a high-performance component library.

### Recommended change

- Document ascending, homogeneous, finite, and aligned data requirements in the shared types and MDX API tables.
- Add development-only warnings with the series id and first invalid index.
- Fold validation into scans already required for extents or stacking where possible.
- Add tests for unsorted x-values, mixed Date/number x-values, non-finite y-values, and mismatched stack lengths.

Production behavior can remain allocation-conscious while development behavior becomes much easier to diagnose.

## 8. Performance is good, but it is not protected by benchmarks

**Priority: Medium**

The core architecture is performance-aware in the places that matter:

- Continuous series render as one SVG path per series rather than one node per point.
- Domains are calculated from full data before downsampling.
- LTTB bounds rendered geometry.
- Coordinate precision is bounded.
- `Intl` formatters are cached.
- Geometry and layout functions are mostly pure.
- Per-chart package entry points support tree shaking.

The informal 100,000-point line test produced 2,400 sampled points and a curved path in a median 3.13 ms after warmup. That does not show a current engine bottleneck. A separate stacked-span hover recomputation was also sub-millisecond in the tested case, so adding broad memoization or caches is not justified by current evidence.

The missing piece is regression protection. There are no chart benchmark files even though the core engineering document says every component should have a benchmark and describes a CI ratchet.

### Recommended change

Add a small set of stable benchmarks before optimizing further:

- 100k-point line and area pipeline.
- Multi-series stacked sampling and path generation.
- Resize/re-layout behavior.
- Hover latency at the maximum rendered sample count.
- Large categorical bar behavior.
- Sankey and treemap layout at documented maximums.

Track algorithmic work and DOM-node bounds where wall-clock timing would be noisy. Use browser timing only for the interactions that need INP-like validation.

Bundle enforcement is already useful, but the documentation and checker disagree: the design document still states a 15 KB total chart target while [`check-bundle-size.mjs`](../scripts/check-bundle-size.mjs) enforces 28 KB. The reviewed output is 25.54 KB gzip total, with marginal chart entries between 0.71 and 2.71 KB. Update the canonical target and report the cold cost of importing one chart in addition to marginal entry costs.

## 9. Resolve the update-animation requirement explicitly

**Priority: Product/engineering decision**

The chart ADR requires smooth enter and update motion. The public chart docs promise mount animation, and [`internal/chart.styles.ts`](../packages/charts/src/internal/chart.styles.ts) explicitly treats data updates as snapping by design.

The implementation is internally consistent; the planning requirement is not. Adding robust path interpolation would introduce runtime, bundle, interruption, and reduced-motion complexity. There is not enough evidence in the current project goals to justify that cost.

### Recommended decision

Amend the v1 requirement to high-quality enter animation with immediate data updates unless user research identifies animated transitions as important for comprehension. If update motion becomes necessary, design it as an opt-in capability with interruption semantics and a measured bundle/performance budget rather than silently expanding the core renderer.

## What is already strong

The following parts should be retained rather than reworked:

- **Library choice:** A scoped first-party SVG engine remains the right decision for this component set. The package does not need the generality or dependency cost of a larger chart framework.
- **Visual defaults:** Desktop output across the reviewed chart families is polished and coherent. Area fills, rounded bars, radial transitions, hierarchy, and flow-chart layouts match the broader system well.
- **Responsive baseline:** Bar and Sankey remained clear at 300 px. The problems are concentrated in label/layout edge cases, not a wholesale responsive failure.
- **Geometry organization:** Pure core functions and chart-specific renderers make correctness testable without mounting React for every case.
- **Large-series strategy:** Full-domain calculation followed by bounded rendering is the correct shape for dashboard-scale continuous data.
- **Interaction model:** Bisected nearest-point hover and a single SVG target avoid the DOM cost of per-point hit targets.
- **Reduced motion:** The CSS-first animation model and reduced-motion handling are appropriate.
- **Theming:** CSS variables and system palette integration give the charts strong out-of-the-box consistency.
- **Packaging shape:** Per-chart entry points and third-party notices are in place.
- **Test baseline:** 246 passing chart tests provide meaningful protection for scale, path, stack, layout, and component behavior.
- **Bundle discipline:** Every marginal chart entry is well below the 5 KB limit, and the complete chart package passes its current budget.

## Assumptions I would change

1. **"SVG means the charts are server-renderable."** SVG permits SSR, but the current measurement lifecycle prevents it for responsive charts. Make dimensions part of the contract or narrow the claim.
2. **"An ARIA label makes a chart accessible."** It makes the image named; it does not expose the information encoded by the image.
3. **"Shared sampling can be based on the first series."** Shared indices are correct, but the selection signal needs to represent all stacked series.
4. **"Smooth update animation is a v1 requirement."** The cost is not justified yet. The current mount-only implementation is a reasonable performance-first choice if the requirement is corrected.
5. **"Color identity follows the series id."** It currently follows position. Either implement stable identity or document the actual behavior.

## Recommended implementation order

1. Define the accessible-data and formatter APIs. These are public contracts and are harder to retrofit after adoption.
2. Reserve chart height and add deterministic-dimension SSR support.
3. Correct stacked-area sampling and null behavior with regression tests.
4. Normalize plot clipping and tooltip coordinate origins, then address mobile/dense labels.
5. Resolve the color identity and input-contract documentation mismatches.
6. Add focused benchmarks and align the documented bundle budget with the enforced one.
7. Amend or explicitly scope the update-animation requirement.

## Out of scope for this review

The roadmap already records broader distribution concerns around generated declarations and compiled StyleX output. Those affect the package pipeline beyond charts and are not counted here as new chart implementation findings.

Minor cleanup, such as removing an unused dependency, is not included in the priority list because it does not materially improve correctness, user experience, or performance.

## Conclusion

The implementation is better than a typical first version and does not need a new foundation. Its main remaining work is contract quality: expose the data accessibly, make dimensions and SSR behavior honest, allow values to be formatted correctly, and close the few stacked/layout correctness holes. Once those are addressed and protected by focused benchmarks, the package will be much closer to the stated goal of a high-performance chart library that is both beautiful and dependable out of the box.
](https://)](https://)
