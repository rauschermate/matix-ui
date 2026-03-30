# Project: matix/ui

always run `bun` never `npm`

## Commands

- `bun install` — install deps
- `turbo build` — build all packages
- `turbo test` — run all tests
- `turbo dev` — dev mode (docs site + watch)
- `oxlint .` — lint
- `oxfmt --check .` — format check

## Architecture

- **Monorepo:** `@matix/tokens` → `@matix/core` → `@matix/components` (+ `@matix/charts`, `@matix/cli`)
- **Styling:** StyleX only. Zero runtime CSS. All tokens via `defineVars` (colors, spacing, radii, typography, motion, shadows, z-index).
- **Headless:** Base UI primitives. We add StyleX styles on top. Use `className` function pattern for state-aware styling.
- **Docs site:** Next.js 15 App Router in `apps/web/`. StyleX via PostCSS plugin.
- **Library build:** tsdown with per-component entry points. Output is ESM + `.d.ts`.

## Git

- Commit messages should be very short, a few words only (e.g. `fix checkbox rendering`)

## Conventions

- No React Context except overlay components (Dialog, Popover, Menu, Toast, Tooltip, Collapsible, Accordion)
- No `useState` unless Base UI requires it
- No inline style objects for visual properties — StyleX only
- CSS over JS for all visual behavior (hover, focus, dark mode, reduced motion)
- Uncontrolled by default, controlled as opt-in
- Server components (Badge, Card, Separator, Skeleton, Kbd, Code, etc.) must NOT have `"use client"`
- `sxState()` and `sxMerge()` are internal — only `sx()` is public API
- `globals.css` is the extracted CSS filename
- Animations use `prefers-reduced-motion` CSS media query, not JS checks
- `MatixProvider` is optional and only read by overlay components

## Watch out for

- StyleX `defineVars` must be in `.stylex.ts` files — the compiler requires it
- `stylex.createTheme()` has strict static analysis — breaks across package boundaries if import paths aren't exact
- Base UI uses `data-*` attributes (e.g. `data-open`); only use `:is([data-*])` selectors for overlay enter/exit animations — nowhere else
- Bundle budget: **<5KB gzipped per component** — hard CI fail
- Always set `"sideEffects": ["*.css"]` in package.json for tree-shaking
