# Project: matix/ui

Always run `bun`, never `npm`.

## Commands

- `bun install` — install deps
- `turbo build` — build all packages
- `turbo test` — run all tests
- `turbo dev` — dev mode (docs site + watch)
- `oxlint .` — lint
- `oxfmt --check .` — format check
- `turbo typecheck` — type-check all packages
- `bun run check-size` — bundle size budget check

## Architecture

- **Monorepo:** `@matixui/tokens` → `@matixui/core` → `@matixui/components` (+ `@matixui/charts`, the `matixui` CLI)
- **Styling:** StyleX only. Zero runtime CSS. Themeable tokens via `defineVars` (colors, spacing, radii, typography, shadows, surface); `motion` and `z-index` are `defineConsts` (inlined, never themed).
- **Headless:** Base UI primitives (`@base-ui/react`). We add StyleX styles on top. Use `className` function pattern for state-aware styling.
- **Docs site:** Next.js 16 App Router in `apps/web/`. StyleX via PostCSS plugin. Prefers port 3000, and takes the next free port when 3000 is busy.
- **Library build:** tsdown with per-component entry points. Output is ESM + `.d.ts`.

## Git

- Commit messages: very short, a few words only (e.g. `fix checkbox rendering`)

## Docs site (`apps/web/`)

- **Dogfood the library.** Anywhere the docs site needs a UI primitive that exists in `@matixui/components` (tabs, buttons, selects, dialogs, badges, etc.), use it. Never hand-roll a replacement with raw divs/buttons and bespoke styles. If the component is missing a feature the docs need, add the feature to the component — don't work around it in the docs app. This is both a consistency guarantee and the best way to surface gaps in our own API.
  - Past mistake to avoid: the ComponentPreview had custom Preview/Code buttons instead of using `Tabs`. Check before building.
- **Never patch theme bugs with custom CSS overrides in `globals.css`.** If a button looks wrong under Liquid Glass / Skeuomorphic / Claymorphic, the answer is _always_ "use the right component variant" — not a `:root[data-theme="..."] .my-class { ... }` reset. Component styles are the contract; themes drive them through tokens. If the docs site is rendering raw `<button>` with bespoke styles, replace it with the actual `Button` component (with the appropriate `variant` and `size`) so theme switches flow through automatically. Custom override blocks are a code smell — they mean we've forked styling for one element and now have to maintain it across every theme.
  - Past mistake to avoid: top-nav icon triggers (theme picker, appearance switcher, hamburger) were raw `<button>` with `.theme-picker-trigger` / `.appearance-switcher` / `.mobile-nav-trigger` classes. Under Liquid Glass they got the frosted treatment from the global `:root[data-theme="liquid-glass"] button` rule, looking outlined instead of ghost. The fix was to swap them for `<Button variant="ghost" size="sm">`, not to add a `:root[data-theme="liquid-glass"] .theme-picker-trigger { backdrop-filter: none; ... }` reset block.
- **Agent docs.** Each component `.mdx` file is also served as Markdown at `/docs/<name>.md`. Each guide has one source, `apps/web/src/app/guides/<name>/content.md`, which renders the page and `/guides/<name>.md`; `oxfmt` does not format its code fences. `/llms.txt` indexes all pages (`apps/web/src/lib/docs-markdown.ts`). Write each code fence so that it stands alone, with its imports. The `matix` skill sends agents to these URLs, so deploy the site when a docs change merges.

## Conventions

- No React Context except overlay components (Dialog, AlertDialog, Popover, Menu, Toast, Tooltip, Collapsible, Accordion, Drawer, DatePicker, DateRangePicker, NavigationMenu)
  - Exception: an AI Element with parts (Tool, Terminal, Task, Subagent, Reasoning, StackTrace, TestResults, Plan, FileTree, Context) can use Context to give the state of its root to its parts. Use it only when a `data-*` attribute on the root cannot do the job: the attribute would also reach a nested component (a Tool inside a Subagent), or the part needs the value in JS (a title text).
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

- Follow the [icon and text alignment rules](docs/styling-contract.md#icon-and-text-alignment) for components and demos. Check wrapped labels and custom icons in a browser.
- StyleX `defineVars` must be in `.stylex.ts` files — the compiler requires it
- `stylex.createTheme()` has strict static analysis — breaks across package boundaries if import paths aren't exact
- Base UI uses `data-*` attributes (e.g. `data-open`); only use `:is([data-*])` selectors for overlay enter/exit animations — nowhere else
- Bundle budget: **<5KB gzipped per component** — hard CI fail (documented exceptions for date-picker/date-range-picker live in `scripts/check-bundle-size.mjs`). An AI Elements component is measured on its own code, without the library components it reuses
- Always set `"sideEffects": ["*.css"]` in package.json for tree-shaking
- After changing component styles, the Next.js dev server must be restarted to pick up StyleX recompilation (HMR does not recompile StyleX from `transpilePackages` sources)

## Skills

The following Claude Code skills are available in `.claude/skills/`:

- **next-best-practices** — Next.js patterns (RSC, data fetching, metadata, error handling)
- **vercel-react-best-practices** — React/Next.js performance optimization

Public skills that ship with the library live in `skills/` (not `.claude/skills/`):

- **matix** (`skills/matix/`) — sets up matix/ui in a new or existing app, checks the result with `scripts/check-page.mjs`, and keeps later UI work on matix. It reads the `matix-migrate` references. The quickstart prompt on the home page and the installation page (`apps/web/src/lib/quickstart.ts`) installs and runs it. The prompt and the skill were tuned in test rounds with coding agents; after a change, run a new round on an empty folder, a shadcn/ui app, and a Vite app, and check each result in a real browser.
- **matix-migrate** (`skills/matix-migrate/`) — guides a consumer's coding agent through a migration from shadcn/ui, MUI, Ant Design, Chakra, Mantine, Radix Themes, HeroUI, Bootstrap, Tailwind, Emotion, or styled-components to matix/ui. Its `references/00-matix-api.md` mirrors the public component and token API — update it in the same PR as any API change. The docs page `apps/web/src/app/docs/migrate` links to it.
