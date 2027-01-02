# @matixui/charts

## 0.2.1

### Patch Changes

- Updated dependencies [47ea38e]
  - @matixui/tokens@0.4.0
  - @matixui/core@0.4.0

## 0.2.0

### Minor Changes

- 556c3bb: Charts take a `palette` prop. `'categorical'` (the default) keeps the eight distinct series hues. `'sequential'` paints the series in steps of one hue, for ordered series such as funnel stages. The hue comes from the new `--mtx-chart-sequential` hook and falls back to the primary color. `@matixui/tokens/derive` adds `toHex()`.

### Patch Changes

- Updated dependencies [556c3bb]
  - @matixui/tokens@0.3.0
  - @matixui/core@0.3.0

## 0.1.3

### Patch Changes

- Updated dependencies [53091f6]
  - @matixui/tokens@0.2.0
  - @matixui/core@0.2.0

## 0.1.2

### Patch Changes

- f183bdc: `BarChart` no longer renders all bars again when the hover index changes. A hover change on a 500-bar chart is about 10 times faster.
- 5bd53ce: `Sparkline` no longer imports the styles of the full charts. A production bundle with only `Sparkline` is about 1.6 KB gzipped smaller.

## 0.1.1

### Patch Changes

- fc7249b: Areas with a constant baseline close each run with two straight segments, so the path string is shorter and faster to build.
- c5c6d26: `BarChart` builds its bar paths and legend entries once per layout, so a hover change does less render work.
- c4507fc: Line and area charts no longer validate and convert their data again when only the chart size changes.
- dd5dd15: The build removes the bare imports of `@stylexjs/stylex` and the `@matixui/tokens` StyleX files that did nothing in the published JavaScript.
- ca559b9: Charts build the hidden data table only when you do not supply `accessibleData`, and they build it again only when the data, the label, `formatters`, or `labels` change.
- Updated dependencies [dd5dd15]
- Updated dependencies [74854cf]
- Updated dependencies [cba3f35]
- Updated dependencies [b9de36e]
  - @matixui/tokens@0.1.1
  - @matixui/core@0.1.1
