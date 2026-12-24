# @matixui/core

## 0.4.0

### Patch Changes

- Updated dependencies [47ea38e]
  - @matixui/tokens@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [556c3bb]
  - @matixui/tokens@0.3.0

## 0.2.0

### Patch Changes

- Updated dependencies [53091f6]
  - @matixui/tokens@0.2.0

## 0.1.1

### Patch Changes

- dd5dd15: The build removes the bare imports of `@stylexjs/stylex` and the `@matixui/tokens` StyleX files that did nothing in the published JavaScript.
- 74854cf: `MatixProvider` now computes each density style on first use, so a bundler can remove the density tables and token imports from apps that only use `useMatixConfig`.
- cba3f35: `useControllableState` keeps the same `setValue` function when the value changes, and `useRowSelection` returns a memoized result, so selection changes no longer recreate every handler.
- b9de36e: `sx()`, `sxState()`, and the `DataTable` cells make fewer small allocations on each render.
- Updated dependencies [dd5dd15]
  - @matixui/tokens@0.1.1
