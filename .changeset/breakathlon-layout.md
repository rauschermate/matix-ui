---
'@matix/components': patch
---

A `className` that reaches a styled part, from Base UI `render` composition or a
`{...stylex.props()}` spread, is added to the part's classes and no longer
replaces them. `Collapsible.Trigger` drops its own look when it gets `render`, so
`render={<Button />}` keeps the Button look.
