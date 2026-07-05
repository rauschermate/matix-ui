# Roadmap

Deferred and upcoming work, in rough priority order. Each item should become a
MATIX issue in Linear once workspace access is restored.

## 1. npm distribution pipeline (StyleX extraction)

**Status:** deferred — needs supervised design work before implementation.

The published dist is not consumable as an npm package yet:

- `packages/components/dist/*.js` ships raw `stylex.create(...)` calls
  (minified since PR #13, but still uncompiled) instead of compiled className
  references.
- No `dist/globals.css` is ever extracted, although `package.json` exports
  `./globals.css` — the design doc's consumer story
  (`import '@matix/components/globals.css'`) does not work.
- `dts: false` for components/core/tokens — no `.d.ts` ships; types resolve
  from `src` via the `types`/`development` export conditions.
- No release/publish workflow (Changesets is configured but nothing publishes).

**Scope:** run the StyleX Babel plugin in the tsdown build, extract
`globals.css`, enable declaration output (or isolated declarations), flip
`are-the-types-wrong` from advisory to blocking in CI, add a publish workflow.
Design doc §6 (CSS Extraction) is the spec. Note: bundle-size numbers are
currently measured on uncompiled-StyleX dist and will shift when this lands.

## 2. Charts, CLI, and registry scope decision

**Status:** charts decided and in progress (v1 on the `charts` branch); CLI
and registry still deferred.

- `@matix/charts` — **decided 2026-07-03**: custom zero-dependency SVG engine
  (uPlot plan dropped; see `docs/research/charting-library-evaluation.md`).
  v1 = LineChart, AreaChart, BarChart, Sparkline (shipped). v1.1 = remaining
  SVG-viable types — pie/donut, radial bar/gauge, radar, funnel, treemap,
  sankey, plus horizontal bars (**shipped on the `chart-v2` branch**). v2 =
  canvas tier for large scatter / dense heatmap / streaming (still deferred).
- `@matix/cli` prints "coming soon" — no `init` / `add` / `diff` commands.
- `apps/registry` is an empty directory; there is no registry API anywhere, so
  the "Option B: copy-paste registry" distribution mode (and the "own your
  code" design principle it serves) doesn't exist.

**Scope:** decide per piece — descope from v0.1.0 explicitly (and amend the
design doc + remove dead scaffolding) or timebox an implementation. The
registry depends on the CLI; charts are independent of both.

## 3. Button `focusVisible` style nulls variant resting shadows

**Status:** ready to implement (small component fix, found during PR #16
review, confirmed twice).

`styles.focusVisible` in `packages/components/src/button/button.tsx` is merged
after the variant styles and declares
`boxShadow: { default: null, ':focus-visible': ... }`. The `default: null`
clobbers every variant's **resting** box-shadow, so all `--mtx-btn-*-shadow`
theme hooks are inert on matix Buttons at rest — themed shadows only appear on
hover, and only bare `<button>` elements show them at rest.

**Scope:** restructure the merge so the focus ring only contributes the
`:focus-visible` state (scope the boxShadow to the pseudo-class without a
`default: null`, or reorder/compose the variant + focus styles). Component
change → tests for resting shadow per variant, bundle-size check. Activates
the shadow half of the theme-hook work shipped in PR #16. Check IconButton for
the same pattern.
