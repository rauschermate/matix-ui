---
'@matixui/components': minor
---

Add dense options for app UI. `Avatar` has two small sizes, `2xs` (16px) and `xs` (20px). `Collapsible.Trigger` takes `indicator` (and `icons.indicator`) to draw a chevron that turns over while the panel is open. `Table` takes `size="sm"` for tight cell padding. The `useRowSelection` prop getters take your own props as a second argument and call your handlers before their own, so a row `onKeyDown` no longer replaces the arrow-key handler.
