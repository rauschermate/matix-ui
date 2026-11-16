---
'@matix/cli': minor
---

Copy matix/ui source into your project, like shadcn/ui. `matix init` copies the tokens
and core utilities, `matix add <names...>` copies components and charts with their
dependencies, and `matix diff` compares your copies with the release. The CLI rewrites
`@matix/*` imports to relative paths and regenerates `appearance.css` for the copied
token paths.
