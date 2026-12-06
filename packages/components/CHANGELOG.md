# @matixui/components

## 0.1.2

### Patch Changes

- d2de130: `ToastProvider` no longer reads the page direction when no toast is open, so hydration does not force a style recalculation.

## 0.1.1

### Patch Changes

- 68e9261: `Calendar`, `DatePicker`, and `DateRangePicker` now share one internal calendar grid, so an app that uses more than one of them loads the grid code once.
- cba3f35: `useControllableState` keeps the same `setValue` function when the value changes, and `useRowSelection` returns a memoized result, so selection changes no longer recreate every handler.
- b9de36e: `sx()`, `sxState()`, and the `DataTable` cells make fewer small allocations on each render.
- Updated dependencies [dd5dd15]
- Updated dependencies [74854cf]
- Updated dependencies [cba3f35]
- Updated dependencies [b9de36e]
  - @matixui/tokens@0.1.1
  - @matixui/core@0.1.1
