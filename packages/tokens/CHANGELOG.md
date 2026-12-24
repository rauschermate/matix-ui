# @matixui/tokens

## 0.4.0

### Minor Changes

- 47ea38e: Liquid Glass matches the macOS controls: capsule buttons with a light rim on the top and bottom edges, a clear slider thumb that bends the track while the user drags it (the bend shows only in Chromium), and thick frosted glass on cards and fields. New theme hooks set the Button radius and outline border width, the field fill, the Switch thumb fill, the Slider track and thumb, and the pill Tab radius. Other themes do not change.

## 0.3.0

### Minor Changes

- 556c3bb: Charts take a `palette` prop. `'categorical'` (the default) keeps the eight distinct series hues. `'sequential'` paints the series in steps of one hue, for ordered series such as funnel stages. The hue comes from the new `--mtx-chart-sequential` hook and falls back to the primary color. `@matixui/tokens/derive` adds `toHex()`.

## 0.2.0

### Patch Changes

- 53091f6: `CodeBlock.Root` sets `color-scheme` from the forced appearance, else the OS setting, so `light-dark()` token colors from a highlighter follow `class="dark"` and `data-appearance="dark"`. `appearance.css` sets the new `--mtx-color-scheme` hook with the marker.

## 0.1.1

### Patch Changes

- dd5dd15: The build removes the bare imports of `@stylexjs/stylex` and the `@matixui/tokens` StyleX files that did nothing in the published JavaScript.
