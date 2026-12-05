# Baseline and final report

Measure before you change anything (Phase 0) and again at the end (Phase 8). Same
machine, same commands, production mode, cold `node_modules` state is not required but
the build cache must be cleared both times.

## What to measure

| Metric                                | How                                                                                                                                                                                                                                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Client JS and CSS (raw, gzip, brotli) | `node <skill-dir>/scripts/bundle-size.mjs <dir> --json .matix-migrate/<before\|after>.json`                                                                                                                                                                                                       |
| Per-route first-load JS               | Add `--routes <html-dir>` to the script. Next.js 16.4 and later print no first-load JS after `next build`, so the script reads each page's `<script>` and stylesheet tags instead. See § Per-route first load. Other frameworks: `--verbose` lists the largest chunks                             |
| Runtime-injected style tags           | In the browser console on the heaviest page: `document.querySelectorAll('style').length` and `[...document.styleSheets].reduce((n, s) => n + (s.cssRules?.length ?? 0), 0)`. CSS-in-JS runtimes inject tags; StyleX injects none                                                                  |
| Dependencies removed                  | In Phase 0, before anything is removed: `du -sh node_modules/<pkg>` for each package that the migration will remove (the old library, its styling runtime, chart and toast packages), saved to `.matix-migrate/before-deps.txt`. In Phase 8: the package count in `package.json` before and after |
| Build time                            | `time <build command>` (informational only)                                                                                                                                                                                                                                                       |
| Lighthouse (optional)                 | Performance score and Total Blocking Time on one heavy page, mobile preset, 3 runs, take the median                                                                                                                                                                                               |

### Build output directory per framework

| Framework               | Build command         | Directory to measure       |
| ----------------------- | --------------------- | -------------------------- |
| Next.js                 | `next build`          | `.next/static`             |
| Vite                    | `vite build`          | `dist/assets`              |
| Remix / React Router v7 | `react-router build`  | `build/client/assets`      |
| Astro                   | `astro build`         | `dist/_astro`              |
| Create React App        | `react-scripts build` | `build/static`             |
| Gatsby                  | `gatsby build`        | `public` (js and css only) |

Clear the cache between measurements (`rm -rf .next` / `dist` / `build`). Ask before
deleting a directory that is not a build output.

## Commands

```bash
# Phase 0
<build>
node <skill-dir>/scripts/bundle-size.mjs .next/static --routes .next/server/app \
  --json .matix-migrate/before.json --verbose
for pkg in <packages the migration removes>; do du -sh "node_modules/$pkg"; done \
  > .matix-migrate/before-deps.txt

# Phase 8
<build>
node <skill-dir>/scripts/bundle-size.mjs .next/static --routes .next/server/app \
  --json .matix-migrate/after.json --verbose
node <skill-dir>/scripts/bundle-size.mjs --compare .matix-migrate/before.json .matix-migrate/after.json
```

The compare output is a markdown table. Paste it into the report. It has one
"first-load JS" row for each route that both measurements contain.

### Per-route first load

`next build` writes the HTML of each static route to `.next/server/app/<route>.html`.
`--routes` reads every `.html` file under the folder, collects the `<script src>` and
stylesheet `<link>` tags, and sums the gzip size of those files. Routes whose name
starts with `_` (`_not-found`, `_global-error`) are skipped.

A dynamic route has no HTML file after the build. Save its HTML from the running
production server into a folder, and pass that folder instead:

```bash
mkdir -p .matix-migrate/html-before
curl -s http://localhost:3000/settings > .matix-migrate/html-before/settings.html
curl -s http://localhost:3000/ > .matix-migrate/html-before/index.html
node <skill-dir>/scripts/bundle-size.mjs .next/static --routes .matix-migrate/html-before \
  --json .matix-migrate/before.json
```

Use the same routes for both measurements. The number covers the chunks in the
initial HTML; chunks that load later (after a click, or for a lazy component) are not
in it.

## Report template

Put this at the end of `MIGRATION.md` and post it in chat.

```markdown
## Migration report

**Scope:** whole codebase | <folders> | one component (<name>)
**Look and feel:** kept current look | matix <theme> | configured Swiss
**Source system:** <name> <version> → matix/ui <version>

### Bundle

| Metric                          | Before | After | Delta |
| ------------------------------- | ------ | ----- | ----- |
| Client JS (gzip)                |        |       |       |
| Client CSS (gzip)               |        |       |       |
| Total (gzip)                    |        |       |       |
| Total (brotli)                  |        |       |       |
| Largest chunk (gzip)            |        |       |       |
| Route `/…` first-load JS (gzip) |        |       |       |

### Runtime

| Metric                          | Before | After |
| ------------------------------- | ------ | ----- |
| `<style>` tags on `/…`          |        |       |
| Style rules injected by JS      |        |       |
| Hydration: style flash (yes/no) |        |       |

### Dependencies

Removed: <list with the sizes from `.matix-migrate/before-deps.txt`>. Added: `@matixui/components`, `@matixui/tokens`, `@matixui/core`,
`@stylexjs/stylex`, `@base-ui/react` (+ `@matixui/charts`, `@tanstack/react-table`).

### Components

| Old | New | Strategy | Call sites | Notes |
| --- | --- | -------- | ---------- | ----- |

### Gaps and deferred work

- …

### Why the numbers moved

- …

### Why matix

<six sentences at most — see 06-why-matix.md>
```

## Rules for the numbers

- Report what you measured. Do not estimate.
- A partial migration usually grows the bundle (two systems). Say so, show the migrated
  route's own numbers, and state that the total drops after cleanup.
- If a number went the wrong way after a whole migration, find out why before you
  report (a barrel import, an unused chart entry, the old CSS still imported) and fix it
  if you can.
- Build time with Babel (Next.js) can be slower than SWC. Report it as informational.
