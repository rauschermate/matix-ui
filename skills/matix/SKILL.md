---
name: matix
description: Set up matix/ui in a new or existing React project, and build UI with it. Use when asked to install, set up, add, start with, or try matix/ui, or when you write UI code in a project that depends on @matixui/components.
---

# matix/ui

matix/ui is a React component library built on Base UI and StyleX. The packages ship
compiled JavaScript and precompiled CSS. The app runs the StyleX compiler only for its
own styles: layouts, themes, and `sx` overrides.

This skill reads references from the `matix-migrate` skill, which sits next to this
folder: `../matix-migrate/references/`. If that folder is missing, install it:
`bunx skills add rauschermate/matix-ui --skill matix-migrate -y`.

Use the package manager of the lockfile. If there is no lockfile, use bun.

## 1. Find the starting point

- **No app yet:** go to § 2.
- **A React app that uses another UI library** (shadcn/ui, MUI, Chakra, Mantine, Ant
  Design, HeroUI, Radix Themes, Bootstrap, Emotion or styled-components components,
  Tailwind component classes): follow the `matix-migrate` skill instead of § 2–4. It asks
  the user two questions. If the user does not answer, propose "keep my current look"
  and "one component first: Button". The setup is done when
  the first component is migrated, the build passes, the check in § 4 step 3 passes on
  the main route, and the screens look as before. Then do § 5.
- **A React app with no UI library:** install the dependencies if `node_modules` is
  missing, then go to § 3.
- **Not a React app:** stop and tell the user that matix/ui needs React 18 or 19.

## 2. Create the app

Use Next.js with the App Router unless the user asks for another framework:

```bash
bunx create-next-app@latest . --yes --ts --src-dir --empty --no-tailwind --use-bun
```

`create-next-app` refuses a folder that has files in it. If the skill install already
wrote `.agents/`, `.claude/`, and `skills-lock.json`, move them to a temporary folder
outside the project, create the app, and move them back.

For Vite, use `bun create vite . --template react-ts`.

## 3. Install and configure

Follow `../matix-migrate/references/01-setup-stylex.md` § 1, 2, 3 (only the part for your
bundler), 4, and 6. Do § 5 only if the project has tests. The parts that break most often:

- Install `@matixui/components @matixui/tokens @matixui/core @stylexjs/stylex @base-ui/react`.
  Then install the StyleX compiler at the version of `@stylexjs/stylex` in `package.json`
  (`<v>` below, for example `0.19.2`):
  - Next.js: `bun add -d @stylexjs/babel-plugin@<v> @stylexjs/postcss-plugin@<v> postcss autoprefixer`
  - Vite: `bun add -d @stylexjs/unplugin@<v>`
- Import `@matixui/components/globals.css` once in the root layout, before the app CSS. It
  also holds the token and core CSS. Without it, the components render unstyled, and
  you get no error.
- Set `dev: false` and `useCSSLayers: false` in every StyleX config.
- Next.js: copy `babel.config.js` as the setup file shows. Its root is `process.cwd()`.
  Do not change it to `__dirname`: under Turbopack, `@/` imports of the app's own
  `.stylex.ts` files then fail.
- Next.js without a `src/` folder: use `app/` where this skill says `src/app/`. Each root
  folder that holds StyleX code must be in the `include` of `postcss.config.mjs`. If one is
  missing, its styles have no CSS, and you get no error.
- Next.js: put `@stylex;` in the global CSS file. `--empty` creates none, so create
  `src/app/globals.css` with that one line. Vite needs no `@stylex;`.
- Delete the starter styles of the template. They set colors and fonts that fight the
  matix tokens. Next.js: `page.module.css` and the template rules in `globals.css`.
  Vite: delete `src/App.css` and its import, and empty `src/index.css` but keep the
  file and its import.
- Style `<body>` with the tokens, so the font, the text color, and the background follow
  the theme and dark mode. New Next.js app: use `assets/layout.tsx` of this skill as the
  root layout. Existing app or Vite: add the body style as § 4 of the setup file shows,
  and keep the rest of the layout. For Liquid Glass, the layout in the Liquid Glass section
  of `../matix-migrate/references/02-tokens-and-themes.md` replaces the asset.

## 4. Prove that it works

1. New app, or an untouched starter template: replace the starter page with `assets/example-page.tsx` (Next.js:
   `src/app/page.tsx`; Vite: `src/App.tsx`). It uses a `Card`, an `Input`, a `Select`, a
   `Switch`, and a `Button` that opens a `Dialog`, laid out with `stylex.create` and the
   tokens. Vite ignores its `'use client'` line.
2. Run `bun run build`, and the lint script if the project has one. Fix every error that
   your change caused.
3. Start the dev server in the background, and wait until it prints its URL. Then:
   - With a browser tool: check that the components have their styles and that the
     dialog opens. Take a screenshot in light and dark mode.
   - Always, also without a browser: run the check script of this skill. It finds the
     matix CSS and a rule for every StyleX class on the page.

     ```bash
     node <skill-dir>/scripts/check-page.mjs http://localhost:3000   # Next.js: the dev URL
     node <skill-dir>/scripts/check-page.mjs --dist dist             # Vite: the build output
     ```

     Vite renders on the client, so its dev URL has no classes to check. Use `--dist`.

     `<skill-dir>` is the folder of this file, for example `.agents/skills/matix`.

   If a style is missing, read `../matix-migrate/references/07-troubleshooting.md`.

## 5. Keep future work on matix

When the setup is committed, include the installed skills (`.agents/`, `.claude/skills/`,
`skills-lock.json`), so that every agent in the project has them. If the linter scans those folders,
add them to its ignore list. Do not edit the skill files.

Add this section to `AGENTS.md`. If the file exists, append the section. If the repo has
a `CLAUDE.md` that does not import `AGENTS.md`, add the section there too.

```md
## UI

This app uses matix/ui. Use the `matix` skill for all UI work.

- Import each component from its entry point: `@matixui/components/button`.
- If matix has a component, use it. Do not build a replacement from raw elements.
- Component list: https://matixui.com/llms.txt. Props and examples of one component:
  `https://matixui.com/docs/<name>.md`.
- Style with StyleX and the matix tokens (`@matixui/tokens/*.stylex`). Override a matix
  component only through its props and its `sx` prop.
```

## Rules for UI work

1. If matix has a component, use it. Read the docs before you write UI code:
   - https://matixui.com/llms.txt lists every component with one line about each.
   - `https://matixui.com/docs/<name>.md` has the import, the props, and examples of one
     component, for example https://matixui.com/docs/select.md. Read the page of each
     component you use, and no others. Fetch them with `curl -fsSL`, several in one
     command: a fetch tool that summarizes can drop props.
   - `https://matixui.com/guides/<name>.md` has the guides: `theming`, `icons`, `rtl`, `ai-chat`,
     `performance`, and `for-platform-teams`.
   - If you cannot reach the site, use `../matix-migrate/references/00-matix-api.md`. It
     is long, so search it for the component names.
2. Import each component from its entry point (`@matixui/components/dialog`), never from
   the barrel `@matixui/components`.
3. Style with `stylex.create` and the tokens: `colors`, `spacing`, `radii`, `fontSize`,
   and the others in `@matixui/tokens`. Do not hard-code colors or sizes. Write longhands:
   StyleX drops `border`, `background`, `animation`, and `all` with no error. Use
   `borderStyle: 'none'` and `backgroundColor: 'transparent'`.
   `Input` and `Select` fill their container. In a row of controls, give the search
   `flex: 1` and `minWidth: 0`, and each `Select` a `width`, with `sx`. If not, each control
   takes its own line. Put a `Combobox` in an element with a width: its `sx` cannot size it.
4. Override a matix component only with its props and its `sx` prop. Do not target it
   with `className`, plain CSS, CSS Modules, or Tailwind.
5. In a Server Component, use the named parts of a compound component (`DialogRoot`,
   `DialogTrigger`), not `Dialog.Root`.
6. Give icons `size="1em"`, so they follow the font size of the component.
7. Themes, dark mode, and custom brand colors: read
   `../matix-migrate/references/02-tokens-and-themes.md`.
   Liquid Glass needs a backdrop and a veil in the root layout, and the page header and
   tabs in a Card: copy them from the Liquid Glass section there.
8. Charts: `bun add @matixui/charts`, and import `@matixui/charts/globals.css`.
9. Chat or agent screens: read `references/ai-chat.md` first. It has the code for the
   `useChat` mapping, the Markdown renderer, the model menu, and the file step. matix has no
   Markdown parser, so you bring `react-markdown`.

## Finish

The check script cannot see a JavaScript error in the browser. A page that renders
blank passes it. So the user must look once:

1. Leave the dev server running, or tell the user the command that starts it.
2. Give the URL and say what the user must see. For the example page: a card with a
   name field, a role select, a switch, and a button that opens a dialog.
3. If the page is blank, the browser console shows the error. Ask the user to paste it.

Then tell the user in a few lines what you set up. Suggest the next step: build the first
real screen, pick a theme, or migrate the rest of the app.
