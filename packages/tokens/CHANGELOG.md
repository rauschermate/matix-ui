# @matixui/tokens

## 0.2.0

### Patch Changes

- 53091f6: `CodeBlock.Root` sets `color-scheme` from the forced appearance, else the OS setting, so `light-dark()` token colors from a highlighter follow `class="dark"` and `data-appearance="dark"`. `appearance.css` sets the new `--mtx-color-scheme` hook with the marker.

## 0.1.1

### Patch Changes

- dd5dd15: The build removes the bare imports of `@stylexjs/stylex` and the `@matixui/tokens` StyleX files that did nothing in the published JavaScript.
