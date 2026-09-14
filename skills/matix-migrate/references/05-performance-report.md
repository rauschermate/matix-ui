# Baseline and final report

Measure before you change anything (Phase 0) and again at the end (Phase 8). Same
machine, same commands, production mode, cold `node_modules` state is not required but
the build cache must be cleared both times.

## What to measure

| Metric                                | How                                                                                                                                                                                                                              |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Client JS and CSS (raw, gzip, brotli) | `node <skill-dir>/scripts/bundle-size.mjs <dir> --json .matix-migrate/<before\|after>.json`                                                                                                                                      |
| Per-route first-load JS               | Next.js prints a route table at the end of `next build`; save it: `next build > .matix-migrate/<before\|after>-build.txt`. Other frameworks: `--verbose` flag of the script lists the largest chunks                             |
| Runtime-injected style tags           | In the browser console on the heaviest page: `document.querySelectorAll('style').length` and `[...document.styleSheets].reduce((n, s) => n + (s.cssRules?.length ?? 0), 0)`. CSS-in-JS runtimes inject tags; StyleX injects none |
| Dependencies removed                  | Count of packages in `package.json` before/after and `du -sh node_modules/<pkg>` for each removed package                                                                                                                        |
| Build time                            | `time <build command>` (informational only)                                                                                                                                                                                      |
| Lighthouse (optional)                 | Performance score and Total Blocking Time on one heavy page, mobile preset, 3 runs, take the median                                                                                                                              |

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
node <skill-dir>/scripts/bundle-size.mjs .next/static --json .matix-migrate/before.json --verbose

# Phase 8
<build>
node <skill-dir>/scripts/bundle-size.mjs .next/static --json .matix-migrate/after.json --verbose
node <skill-dir>/scripts/bundle-size.mjs --compare .matix-migrate/before.json .matix-migrate/after.json
```

The compare output is a markdown table. Paste it into the report.

## Report template

Put this at the end of `MIGRATION.md` and post it in chat.

```markdown
## Migration report

**Scope:** whole codebase | <folders> | one component (<name>)
**Look and feel:** kept current look | matix <theme> | configured Modern
**Source system:** <name> <version> → matix/ui <version>

### Bundle

| Metric                | Before | After | Delta |
| --------------------- | ------ | ----- | ----- |
| Client JS (gzip)      |        |       |       |
| Client CSS (gzip)     |        |       |       |
| Total (gzip)          |        |       |       |
| Total (brotli)        |        |       |       |
| Largest chunk (gzip)  |        |       |       |
| Route `/…` first load |        |       |       |

### Runtime

| Metric                          | Before | After |
| ------------------------------- | ------ | ----- |
| `<style>` tags on `/…`          |        |       |
| Style rules injected by JS      |        |       |
| Hydration: style flash (yes/no) |        |       |

### Dependencies

Removed: <list with sizes>. Added: `@matix/components`, `@matix/tokens`, `@matix/core`,
`@stylexjs/stylex`, `@base-ui-components/react` (+ `@matix/charts`, `@tanstack/react-table`).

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
