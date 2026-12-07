---
name: matix-migrate
description: Migrate a React codebase to matix/ui from shadcn/ui, Material UI (MUI), Ant Design, Chakra UI, Mantine, Radix Themes, HeroUI/NextUI, react-bootstrap, Tailwind-only UI, Emotion, styled-components, or another component library or CSS-in-JS system. Use when asked to migrate, switch, replace, adopt, or trial matix/ui, or to map an existing design system's tokens and components onto matix. Runs discovery, asks two scope questions (keep the current look or adopt a matix theme; whole codebase, a part, or one component), installs and configures StyleX, builds a matix theme from the old tokens, converts components one by one, keeps both systems working during partial migrations, verifies, and reports a before/after bundle comparison.
---

# Migrate to matix/ui

You are the coding agent that moves this codebase to matix/ui. matix/ui is a React
component library built on Base UI primitives and StyleX. It has zero runtime CSS, a
typed `sx` override, hard bundle budgets, and accessible defaults.

Work through the phases in order. Do not skip Phase 1. Load a reference file only when
the phase needs it. `<skill-dir>` is the folder that contains this file.

## Ground rules

1. StyleX is the only styling system for matix components. Never target matix internals
   with plain CSS, CSS Modules, Tailwind, or `className`. Use component props, themes,
   and the typed `sx` prop.
2. Import each component from its entry point: `@matixui/components/button`. Never import
   from the barrel `@matixui/components`.
3. If matix has a component, use it. Do not hand-roll a replacement from raw elements.
4. Preserve behavior. A migrated screen must do the same thing with the same data flow.
   Change visuals only within the answer to Question 1.
5. Keep the build green after every component: typecheck, lint, and tests pass before
   you move to the next one.
6. Do not delete the old library, its provider, or its CSS before Phase 7. Phase 7 runs
   only for a whole-codebase migration.
7. Commit small. One component family or one screen per commit. Do not push unless the
   user asks.
8. Log every decision in `MIGRATION.md` at the repo root: token mapping, component
   mapping, gaps, deferred work, and the final report.
9. Ask before any destructive step (deleting files, removing packages, rewriting a
   global stylesheet).

## Phase 0 — Discover

Do not change application code in this phase.

1. If `node_modules` is missing, install the dependencies. Create `.matix-migrate/` at
   the repo root and add it to `.gitignore`.
2. Detect the stack:
   `node <skill-dir>/scripts/detect.mjs --root . --json > .matix-migrate/detect.json`
   Then run it again without `--json` and read the summary. It reports the framework,
   bundler, package manager, test runner, UI and styling packages, chart and icon
   libraries, and which `from-*.md` guide applies.
3. Inventory the components in use:
   `node <skill-dir>/scripts/inventory.mjs --root . --json > .matix-migrate/inventory.json`
   It lists each source-system component, its usage count, the files, and the matix
   target. Read the human summary too (run it without `--json`).
4. Read `references/00-matix-api.md` (the target) and the matching
   `references/from-<system>.md`. If several systems are present, read each guide.
   If none matches, read `references/from-other-systems.md`.
5. Find the theme sources and note their paths in `MIGRATION.md`: theme provider files,
   token files, global CSS, Tailwind config, `components.json`, SCSS variables.
6. Record the baseline before any change. Run the production build and measure it:
   `node <skill-dir>/scripts/bundle-size.mjs <build-output-dir> --routes <html-dir> --json .matix-migrate/before.json`
   (Next.js: `.next/static` and `.next/server/app`). Also save `du -sh` of every package
   that the migration will remove, now, while they are still installed. See
   `references/05-performance-report.md` for the output directory per framework and the
   other numbers to capture (route sizes, runtime style tags, dependency sizes).

## Phase 1 — Ask the two questions

Ask both questions in one message. If the user already answered in the request, do not
ask again. Do not start Phase 2 before you have both answers.

**Question 1 — Look and feel.** "Do you want to keep the look and feel of your current
system, or adopt a matix theme?"

- **Keep the current look.** Phase 3 builds a matix theme from the old tokens.
- **Adopt a matix theme.** Ask which one: Swiss (default, no extra setup), Modern,
  Liquid Glass, Skeuomorphic, or Claymorphic. Offer the optional configuration: primary
  color, border radius, density (compact, regular, comfortable), and dark mode
  strategy (follow the OS, a manual toggle, or both).
- **Configure.** Swiss with the user's own seeds, radius, and density.

**Question 2 — Scope.** "Do you want to migrate the whole codebase, a part of it, or
test one component first?"

- **Whole codebase.** All phases. Phase 7 removes the old system.
- **A part.** Ask for the directories or features. Phase 4 (coexistence) is mandatory.
  Skip Phase 7.
- **One component first.** Ask which one (suggest Button). Do Phases 2 and 3 with the
  minimum setup, migrate that component in the agreed scope, report, then stop and
  ask whether to continue.

Confirm the package manager and the commit cadence only if they are unclear.

## Phase 2 — Install and configure StyleX

Follow `references/01-setup-stylex.md`.

1. Install `@matixui/components`, `@matixui/tokens`, `@matixui/core`, `@stylexjs/stylex`,
   and `@base-ui/react`. Add `@matixui/charts` when the app has charts and
   `@tanstack/react-table` when it needs `DataTable`. v9 is the supported line.
2. Import `@matixui/components/globals.css` (and `@matixui/charts/globals.css`) once in the
   app entry. These precompiled stylesheets style the components.
3. Install the StyleX compiler for the bundler in use and configure it, with `dev: false`.
   The compiler is for the app's own styles: the theme, the layout, and `sx`. Add the
   `@stylex;` CSS entry point.
4. Set the font, the text color, and the background on `<body>` with the tokens.
5. Configure the test runner so matix components render in tests.
6. Smoke test: render a `<Button>` and one app style on a scratch route or story, run the
   dev server, and run a production build. Fix every problem before you continue. See
   `references/07-troubleshooting.md`.

If the user wants to own the component code, copy the source with the `matixui` CLI instead
of steps 1 and 2. See `references/01-setup-stylex.md` § Copy the source instead. Copied
charts need the Node types (`@types/node`, and `node` in any `tsconfig` `types` list).

## Phase 3 — Tokens and theme

Follow `references/02-tokens-and-themes.md`.

- **Keep the current look:** extract the old tokens, map them to matix tokens with the
  master table, write `src/theme/matix-theme.stylex.ts`, and apply it on the app root.
  Check contrast with `node <skill-dir>/scripts/contrast.mjs <fg> <bg>`.
- **Adopt a matix theme:** apply the theme as the reference shows. Set seeds, radius, and
  density if the user asked for them.
- Implement the dark mode strategy.
- Record the token mapping table in `MIGRATION.md`.
- Re-check the smoke component in light and dark appearance.

## Phase 4 — Coexistence

Follow `references/03-coexistence.md` whenever the old system stays in the tree: for a
partial scope, and for a whole migration while it is in progress. It covers CSS resets
and cascade layers, fonts, z-index and portals, focus traps, one source of truth for
both themes, dark mode signals, form libraries, import boundaries, and the removal plan.

## Phase 5 — Migrate component by component

Follow `references/04-component-playbook.md` and the mapping tables in
`references/from-<system>.md`.

- Order: leaves first (Button, IconButton, Badge, Avatar, Separator, Skeleton, Spinner),
  then form controls, then overlays by user flow, then navigation, then data display,
  then charts, then layout and typography primitives.
- Per component: inventory → read every usage pattern → decide direct replacement,
  adapter, composition, or keep-old → migrate the call sites in scope → typecheck, lint,
  tests → visual check → commit → update `MIGRATION.md`.
- Track progress: `node <skill-dir>/scripts/inventory.mjs --root . --progress`.

## Phase 6 — Verify

1. Typecheck, lint, unit tests, and the production build pass.
2. Run the app. Open every migrated screen in light and dark appearance. Compare with
   the old screens or screenshots. If a browser tool is available, take screenshots and
   put them in `.matix-migrate/screens/`.
3. Check keyboard flows for every interactive component you migrated: focus ring, Tab
   order, Escape closes overlays, arrow keys in menus and tabs.
4. Run an accessibility check where one exists (axe in tests, Storybook a11y, Lighthouse).
5. Fix what you find before Phase 7.

## Phase 7 — Clean up (whole codebase only)

Ask before you delete. Then remove the old library packages, providers, global CSS,
theme files, compiler plugins (Emotion Babel plugin, Tailwind plugins), and unused icon
packages. Remove adapters that only re-export matix components. Run Phase 6 again.

## Phase 8 — Report

Follow `references/05-performance-report.md`.

1. Build again and measure with the same `--routes` folder as in Phase 0:
   `node <skill-dir>/scripts/bundle-size.mjs <build-output-dir> --routes <html-dir> --json .matix-migrate/after.json`
2. Compare:
   `node <skill-dir>/scripts/bundle-size.mjs --compare .matix-migrate/before.json .matix-migrate/after.json`
3. Write the report into `MIGRATION.md` with the template, and post it in chat. State
   the numbers as measured. If a number went up (a partial migration keeps two systems),
   say so and explain why.
4. Close with the short "Why matix" section from `references/06-why-matix.md`, in your
   own words, at most six sentences.

## Deliverables

- `MIGRATION.md`: scope, answers to the two questions, token map, component map, gaps,
  deferred work, and the report.
- `src/theme/matix-theme.stylex.ts` (or the theme setup for a bundled theme).
- Compiler and test configuration for StyleX.
- Migrated components in scope, each in its own commit.
- The before/after report.

## Reference index

| File                                  | Load when                                                                                                |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `references/00-matix-api.md`          | Phase 0, and whenever you need a component or token                                                      |
| `references/01-setup-stylex.md`       | Phase 2                                                                                                  |
| `references/02-tokens-and-themes.md`  | Phase 3                                                                                                  |
| `references/03-coexistence.md`        | Phase 4                                                                                                  |
| `references/04-component-playbook.md` | Phase 5                                                                                                  |
| `references/05-performance-report.md` | Phase 0 (baseline) and Phase 8                                                                           |
| `references/06-why-matix.md`          | Phase 8                                                                                                  |
| `references/07-troubleshooting.md`    | Any time a build, style, or theme does not work                                                          |
| `references/from-shadcn.md`           | shadcn/ui, and the AI Elements registry (`components/ai-elements/*`)                                     |
| `references/from-mui.md`              | Material UI, MUI X, Joy UI                                                                               |
| `references/from-antd.md`             | Ant Design                                                                                               |
| `references/from-chakra.md`           | Chakra UI v2 and v3                                                                                      |
| `references/from-mantine.md`          | Mantine                                                                                                  |
| `references/from-radix-themes.md`     | Radix Themes                                                                                             |
| `references/from-heroui.md`           | HeroUI / NextUI                                                                                          |
| `references/from-bootstrap.md`        | Bootstrap, react-bootstrap, reactstrap                                                                   |
| `references/from-tailwind.md`         | Tailwind-only UI, Headless UI, Radix Primitives, React Aria, DaisyUI, Flowbite                           |
| `references/from-emotion-styled.md`   | Emotion, styled-components, bespoke CSS-in-JS design systems                                             |
| `references/from-other-systems.md`    | Fluent, Carbon, Polaris, Primer, Blueprint, Panda, vanilla-extract, and others; chart and icon libraries |
