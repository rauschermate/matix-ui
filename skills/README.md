# matix/ui skills

Agent skills that ship with matix/ui. A skill is a folder with a `SKILL.md` (frontmatter
plus instructions) and optional `references/` and `scripts/`. Coding agents load the
`SKILL.md` when the task matches its description and read the references on demand.

| Skill                              | Purpose                                                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [`matix-migrate`](./matix-migrate) | Migrate an app from shadcn/ui, MUI, Ant Design, Chakra, Mantine, Emotion, Tailwind, and other systems to matix/ui |

## Install into your project

With the `skills` CLI (Claude Code, Cursor, Codex, OpenCode, Cline, and others):

```bash
npx skills add rauschermate/matix-ui --skill matix-migrate
```

Add `-g` to install for every project. Or copy the folder by hand:

```bash
# Claude Code
cp -r skills/matix-migrate .claude/skills/matix-migrate
# Cursor
cp -r skills/matix-migrate .cursor/skills/matix-migrate
# Codex
cp -r skills/matix-migrate .agents/skills/matix-migrate
```

Then ask your agent: "Migrate this app to matix/ui." The docs page **Getting Started →
Migrate to matix** (`apps/web/src/app/docs/migrate`) has copy-and-paste prompts.

## Run the scripts by hand

The scripts need Node 18 or later and no dependencies.

```bash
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
