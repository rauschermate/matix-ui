# matix/ui skills

Agent skills that ship with matix/ui. A skill is a folder with a `SKILL.md` (frontmatter
plus instructions) and optional `references/` and `scripts/`. Coding agents load the
`SKILL.md` when the task matches its description and read the references on demand.

| Skill                              | Purpose                                                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [`matix`](./matix)                 | Set up matix/ui in a new or existing app, check the result, and keep later UI work on matix                       |
| [`matix-migrate`](./matix-migrate) | Migrate an app from shadcn/ui, MUI, Ant Design, Chakra, Mantine, Emotion, Tailwind, and other systems to matix/ui |

`matix` reads the references of `matix-migrate`, so install both.

## Install into your project

With the `skills` CLI (Claude Code, Cursor, Codex, OpenCode, Cline, and others):

```bash
bunx skills add rauschermate/matix-ui --skill matix matix-migrate -y
```

Name the skills. Without `--skill`, the CLI also offers the internal skills of this repo.

Add `-g` to install for every project. Or copy the folders by hand:

```bash
# Claude Code
cp -r skills/matix skills/matix-migrate .claude/skills/
# Cursor
cp -r skills/matix skills/matix-migrate .cursor/skills/
# Codex
cp -r skills/matix skills/matix-migrate .agents/skills/
```

The home page and **Getting Started → Installation** show the quickstart prompt that
installs both skills and runs `matix` (`apps/web/src/lib/quickstart.ts`). The page
**Getting Started → Migrate to matix** (`apps/web/src/app/docs/migrate`) has prompts for
a full migration.

## Run the scripts by hand

The scripts need Node 18 or later and no dependencies.

```bash
node skills/matix/scripts/check-page.mjs http://localhost:3000   # do the matix and app styles reach the page?
node skills/matix-migrate/scripts/detect.mjs --root .            # what is this app built with?
node skills/matix-migrate/scripts/inventory.mjs --root .         # which components, how often, and the matix target
node skills/matix-migrate/scripts/inventory.mjs --root . --progress
node skills/matix-migrate/scripts/bundle-size.mjs .next/static --json before.json
node skills/matix-migrate/scripts/bundle-size.mjs --compare before.json after.json
node skills/matix-migrate/scripts/contrast.mjs '#0f172a' '#ffffff'
```

## Contributing

- Keep `SKILL.md` short; put detail in `references/`.
- Every component or token named in a reference must exist in `packages/`. When a
  component API changes, update `references/00-matix-api.md` and the affected
  `from-*.md` rows in the same pull request.
- Scripts stay dependency-free and must pass `oxlint` and `oxfmt`.
