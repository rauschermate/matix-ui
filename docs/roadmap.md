# Roadmap

Deferred and upcoming work in dependency order. Each item should become a MATIX issue
in Linear once workspace access is restored. The priorities incorporate the July 2026
[Astryx source audit](./astryx-competitive-analysis.md); competitor breadth alone is
not a reason to add surface area.

## P0.1 — npm distribution and compatibility

**Status:** deferred — needs supervised build/release design before implementation.

The current dist is not consumable as a conventional npm package:

- `packages/components/dist/*.js` ships raw `stylex.create(...)` calls (minified since
  PR #13, but still uncompiled) instead of compiled class references.
- No `dist/globals.css` is extracted although `package.json` exports
  `./globals.css`; `import '@matix/components/globals.css'` does not work.
- `dts: false` for components/core/tokens means no declarations ship in `dist`; types
  currently resolve from packaged source through conditional exports.
- There is no release/publish workflow. Changesets is configured but nothing
  publishes.
- `@matix/components` declares Base UI `>=1.0.0`, while the workspace installs
  `1.0.0-rc.0`; the package does not satisfy its own tested dependency state.
- The packages advertise React >=18 but CI only exercises React 19. StyleX is declared
  as the very broad `>=0.10.0` while the workspace uses `0.18.x`; compatibility across
  that pre-1.0 range is unverified.

**Scope:**

- Run the StyleX Babel transform in the package build and extract production CSS.
- Emit declarations, validate every export, and make `are-the-types-wrong` blocking.
- Add a Changesets release workflow with npm provenance.
- Pack the real artifact and smoke-test it in minimal Next.js and Vite consumers.
- Resolve the Base UI range mismatch; constrain or test the StyleX range.
- Add a React 18/19 compatibility matrix or narrow the advertised React peer range.

Design doc §6 (CSS Extraction) remains the architectural starting point, but the
packed-consumer tests are the acceptance contract.

## P0.2 — delivered-performance validation

**Status:** not started — depends on the valid npm artifacts produced by P0.1.

Matix deliberately keeps visual customization inside component props, themes, and
typed StyleX `sx` overrides. A framework-neutral cascade contract, root `className`,
stable styling selectors, and Tailwind/CSS Modules override support are explicit
non-goals; see the [StyleX-only styling contract](./styling-contract.md).

The existing size checker is valuable but measures matix-owned JS only: it ignores
external imports and compiled CSS. It proves regression discipline, not yet the bundle
cost a consumer receives.

**Scope:**

- Add hard raw and compressed budgets for each public package's compiled CSS.
- Add representative packed-tarball cold-bundle scenarios for Button, Dialog, a form,
  DataTable, and a chart.
- Measure the complete production graph: matix JavaScript, library-specific peers,
  shared chunks, and imported CSS.
- Lock consumer toolchain and dependency versions, then report base-versus-head changes
  with an explicit regression policy.
- Keep the current per-entry/package own-code budgets and benchmark ratchet as
  complementary regression gates.
- Publish the measurement method and use the same scenarios for any competitor
  comparison.

Do not market end-user performance leadership until these scenarios produce an
apples-to-apples result.

## P1.1 — chart, theme, and browser-accessibility quality

**Status:** chart v1 and v1.1 are on master; material/effect themes exist; browser-level
cross-theme regression coverage is incomplete.

`@matix/charts` is a custom zero-dependency React/SVG engine (the uPlot plan was
dropped; see `docs/research/charting-library-evaluation.md`). It now covers the ten
public chart entry points planned for the SVG tier. The next gain is contract quality,
not an indiscriminate chart-count race.

**Scope:**

- Continue improving chart interaction, formatting, responsive behavior, animation,
  accessible data, and non-Cartesian visual quality.
- Maintain marginal and package-total chart budgets.
- Treat Liquid Glass, Skeuomorphic, and Claymorphic as coherent material/effect systems,
  with gallery-quality examples rather than isolated token swaps.
- Make consumer-facing theme generation emit StyleX theme source; treat the current
  raw CSS-variable export as internal tooling until then.
- Add Storybook/browser axe, keyboard, and visual-regression coverage across themes.
- Do not add WebGL/canvas infrastructure without a demonstrated large-data workload.

## P1.2 — bounded interoperability spike

**Status:** not started; this is evidence gathering, not a commitment to reposition
matix as an Astryx layer.

`@matix/charts` is independent of `@matix/components`, so standalone components and
interoperable charts are compatible strategies. A full theme layer over another
component system is harder: resets, token namespaces, CSS layers, and component
styling all overlap.

**Scope:**

- Render representative matix charts inside an Astryx theme.
- Map one matix theme through an explicit semantic-token adapter.
- Measure CSS/bundle impact and check theme contrast and accessibility.
- Document whether an adapter has enough value to become a supported package.

If the adapter is fragile or expensive, keep matix standalone; chart independence is
valuable either way.

## P2 — canonical registry and agent tooling

**Status:** deferred. `@matix/cli` is a stub and `apps/registry` is empty.

The minimal hosted MCP surface can be small, but it depends on trustworthy component,
documentation, and template data. Build one source of truth before separate CLI/MCP
implementations drift.

**Scope, in order:**

1. Define a typed registry schema for components, props, examples, dependencies,
   accessibility notes, and blocks/templates.
2. Generate compact in-package `docs.mjs` and human documentation from that metadata.
3. Implement local CLI `search`, `component`, and `docs` with stable JSON/dense output.
4. Promote existing blocks into registry-backed, CLI-retrievable templates.
5. Generate `llms.txt` and agent instruction files from the same data.
6. Add a hosted MCP facade with `search` and `get` after the local APIs are stable.

## P3 — ownership and migration machinery

**Status:** deferred until package layout, registry schemas, source packaging, and
versioning are stable.

- Swizzle/eject is not a small standalone feature: it needs source packaging, import
  rewriting, path safety, build guidance, compatibility rules, and tests.
- Add `doctor`, codemods/`upgrade`, and integration discovery only after the same
  contracts are versioned and publishable.
- Do not copy Astryx's decision to ship all tests and source documentation in the core
  package without measuring install footprint and establishing a user need.

## Component Fix — Button focus style nulls resting shadows

**Status:** ready to implement (small component fix, found during PR #16 review and
confirmed twice).

`styles.focusVisible` in `packages/components/src/button/button.tsx` is merged after
the variant styles and declares
`boxShadow: { default: null, ':focus-visible': ... }`. The `default: null` clobbers
every variant's resting box-shadow, so all `--mtx-btn-*-shadow` theme hooks are inert
on matix Buttons at rest. Themed shadows only appear on hover, and only bare
`<button>` elements show them at rest.

**Scope:** restructure the merge so the focus ring contributes only the
`:focus-visible` state, or reorder/compose the variant and focus styles. Add tests for
the resting shadow of each variant, run the bundle-size check, and inspect IconButton
for the same pattern.
