---
'@matixui/charts': minor
'@matixui/tokens': minor
---

Charts take a `palette` prop. `'categorical'` (the default) keeps the eight distinct series hues. `'sequential'` paints the series in steps of one hue, for ordered series such as funnel stages. The hue comes from the new `--mtx-chart-sequential` hook and falls back to the primary color. `@matixui/tokens/derive` adds `toHex()`.
